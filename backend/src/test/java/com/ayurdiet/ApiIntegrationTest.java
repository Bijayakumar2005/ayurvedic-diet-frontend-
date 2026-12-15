package com.ayurdiet;

import com.ayurdiet.repository.UserRepository;
import com.ayurdiet.repository.AppointmentRepository;
import com.ayurdiet.repository.DietPlanRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.MediaType.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:integration;DB_CLOSE_DELAY=-1",
        "file.upload-dir=target/test-photos", "gemini.api.key=",
        "app.cors.allowed-origins=https://demo.example/", "app.doctor.invite-code=test-only"
})
@AutoConfigureMockMvc
class ApiIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;
    @Autowired AppointmentRepository appointments;
    @Autowired DietPlanRepository plans;

    private ResultActions send(String path, String auth, Map<String, String> body) throws Exception {
        return mvc.perform(post("/api/" + path).header("Authorization", auth)
                .contentType(APPLICATION_JSON).content(json.writeValueAsBytes(body)));
    }

    private JsonNode result(ResultActions response) throws Exception {
        return json.readTree(response.andReturn().getResponse().getContentAsByteArray());
    }

    private String account(String email, String role) throws Exception {
        send("auth/signup", "", Map.of("email", email, "name", "Demo", "role", role,
                "password", "test-user", "confirmPassword", "test-user", "inviteCode", "test-only"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.user.password").doesNotExist())
                .andExpect(jsonPath("$.user.accountKey").doesNotExist());
        JsonNode login = result(send("auth/login", "", Map.of("email", email, "password", "test-user"))
                .andExpect(status().isOk()));
        return "Bearer " + login.get("token").asText();
    }

    @Test
    void healthAndVercelPreflight() throws Exception {
        mvc.perform(get("/api/health")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ok"));
        mvc.perform(options("/api/user/profile").header("Origin", "https://demo.example")
                .header("Access-Control-Request-Method", "PUT")
                .header("Access-Control-Request-Headers", "authorization,content-type"))
                .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin", "https://demo.example"));
        mvc.perform(get("/api/foods")).andExpect(status().isUnauthorized());
    }

    @Test
    void accountAndInputValidation() throws Exception {
        send("auth/signup", "", Map.of()).andExpect(status().isBadRequest());
        String auth = account("Demo@example.org", "patient");
        assertThat(users.findByEmail("demo@example.org").orElseThrow().getPassword()).startsWith("$2");
        send("auth/signup", "", Map.of("name", "Demo", "email", "demo@example.org", "role", "patient",
                "password", "test-user", "confirmPassword", "test-user")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/auth/me").header("Authorization", auth)).andExpect(status().isOk())
                .andExpect(jsonPath("$.user.email").value("demo@example.org"));
        send("auth/signup", "", Map.of("email", "arjun.nair@ayurdiet.com", "role", "doctor", "name", "Demo",
                "password", "test-user", "confirmPassword", "test-user")).andExpect(status().isBadRequest());
    }

    @Test
    void seededCatalogAndChatWithoutProvider() throws Exception {
        String auth = account("food@example.org", "patient");
        mvc.perform(get("/api/foods").header("Authorization", auth))
                .andExpect(jsonPath("$.foods.length()").value(12)).andExpect(jsonPath("$.categories").isNotEmpty());
        JsonNode foods = result(mvc.perform(get("/api/foods").param("query", "brown rice")
                .header("Authorization", auth)).andExpect(jsonPath("$.foods[0].name").value("Brown Rice")));
        mvc.perform(get("/api/foods/" + foods.at("/foods/0/id")).header("Authorization", auth))
                .andExpect(status().isOk()).andExpect(jsonPath("$.category").value("Grains"));
        send("chat/chat", auth, Map.of("message", "Hello")).andExpect(status().isOk())
                .andExpect(jsonPath("$.reply").value(org.hamcrest.Matchers.containsString("Live chat is off")));
    }

    @Test
    void photoUploadReadAndRemove() throws Exception {
        String auth = account("photo@example.org", "patient");
        byte[] png = Base64.getDecoder().decode(
                "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=");
        JsonNode profile = result(mvc.perform(multipart(HttpMethod.PUT, "/api/user/profile")
                .file(new MockMultipartFile("imageFile", "photo.png", "image/png", png))
                .param("name", "Profile").param("age", "22").header("Authorization", auth))
                .andExpect(status().isOk()).andExpect(jsonPath("$.user.age").value(22)));
        String photo = "/uploads/" + profile.at("/user/photoUrl").asText();
        mvc.perform(get(photo)).andExpect(content().bytes(png));
        mvc.perform(multipart(HttpMethod.PUT, "/api/user/profile").param("name", "Profile")
                .param("removePhoto", "true").header("Authorization", auth)).andExpect(status().isOk());
        mvc.perform(get(photo)).andExpect(status().isNotFound());
    }

    @Test
    void generateViewDownloadAndDelete() throws Exception {
        String auth = account("plan@example.org", "patient");
        send("diet-plans/generate", auth, Map.of()).andExpect(status().isBadRequest());
        JsonNode created = result(send("diet-plans/generate", auth, Map.of("healthGoals", "Demo", "dietType", "Vegan"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.meals.length()").value(3))
                .andExpect(jsonPath("$.dietPlan.primaryDosha").value("General")));
        assertThat(created.path("meals").toString()).doesNotContain("ghee");
        String path = "/api/diet-plans/" + created.at("/dietPlan/id");
        mvc.perform(get("/api/diet-plans").header("Authorization", auth)).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get(path).header("Authorization", auth)).andExpect(jsonPath("$.meals[0].mealType").value("Breakfast"));
        byte[] pdf = mvc.perform(get(path + "/download").header("Authorization", auth))
                .andExpect(status().isOk()).andExpect(content().contentType(APPLICATION_PDF))
                .andReturn().getResponse().getContentAsByteArray();
        assertThat(pdf).startsWith("%PDF-".getBytes(java.nio.charset.StandardCharsets.US_ASCII));
        mvc.perform(delete(path).header("Authorization", auth)).andExpect(status().isOk());
        mvc.perform(get(path).header("Authorization", auth)).andExpect(status().isNotFound());
    }

    @Test
    void consultationAndAccountRemoval() throws Exception {
        String patient = account("consult@example.org", "patient");
        String other = account("other@example.org", "patient");
        JsonNode list = result(mvc.perform(get("/api/practitioners").header("Authorization", patient))
                .andExpect(jsonPath("$.length()").value(3)));
        String doctor = account(list.at("/0/email").asText(), "doctor");
        String path = "practitioners/" + list.at("/0/id");
        send(path + "/book", patient, Map.of()).andExpect(status().isBadRequest());
        send(path + "/book", patient, Map.of("patientName", "Test", "patientEmail", "consult@example.org",
                "patientPhone", "0000000000", "appointmentDateTime", LocalDateTime.now().plusDays(3).toString()))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.appointment.user").doesNotExist());
        String url = "/api/" + path + "/appointments";
        for (String viewer : new String[]{patient, doctor}) {
            mvc.perform(get(url).header("Authorization", viewer)).andExpect(jsonPath("$.appointments.length()").value(1));
        }
        mvc.perform(get(url).header("Authorization", other)).andExpect(jsonPath("$.appointments").isEmpty());
        send("diet-plans/generate", patient, Map.of("healthGoals", "Demo", "dietType", "Vegetarian"))
                .andExpect(status().isCreated());
        Long id = users.findByEmail("consult@example.org").orElseThrow().getId();
        mvc.perform(delete("/api/user/profile").header("Authorization", patient)).andExpect(status().isOk());
        assertThat(users.findById(id)).isEmpty();
        assertThat(plans.findByUserId(id)).isEmpty();
        assertThat(appointments.findByPractitionerId(list.at("/0/id").asLong())).isEmpty();
    }
}
