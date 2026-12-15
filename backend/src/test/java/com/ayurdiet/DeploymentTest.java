package com.ayurdiet;

import com.ayurdiet.controller.HealthRestController;
import com.ayurdiet.service.GeminiService;
import org.junit.jupiter.api.Test;
import org.springframework.boot.availability.ApplicationAvailability;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;

import javax.sql.DataSource;
import java.sql.Connection;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class DeploymentTest {
    @Test
    void readinessRequiresWritableStorage() throws Exception {
        DataSource source = mock(DataSource.class);
        Connection connection = mock(Connection.class);
        ApplicationAvailability availability = mock(ApplicationAvailability.class);
        when(source.getConnection()).thenReturn(connection);
        when(connection.isValid(2)).thenReturn(true);
        HealthRestController health = new HealthRestController(source, availability);
        when(availability.getReadinessState()).thenReturn(ReadinessState.REFUSING_TRAFFIC);
        assertThat(health.health().getStatusCodeValue()).isEqualTo(503);
        when(availability.getReadinessState()).thenReturn(ReadinessState.ACCEPTING_TRAFFIC);
        when(connection.isReadOnly()).thenReturn(true);
        assertThat(health.health().getStatusCodeValue()).isEqualTo(503);
    }

    @Test
    void optionalChatUsesConfiguredModelAndCombinesTextParts() {
        AtomicReference<MockRestServiceServer> mockServer = new AtomicReference<>();
        RestTemplateBuilder builder = new RestTemplateBuilder().additionalCustomizers(
                client -> mockServer.set(MockRestServiceServer.bindTo(client).build()));
        GeminiService service = new GeminiService(builder, "test-only", "example-model");
        mockServer.get().expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/example-model:generateContent"))
                .andExpect(header("x-goog-api-key", "test-only"))
                .andExpect(jsonPath("$.contents[0].parts[0].text").value("Hello"))
                .andRespond(withSuccess("{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"Hi\"},{\"text\":\"!\"}]}}]}",
                        MediaType.APPLICATION_JSON));
        assertThat(service.getGeminiResponse("Hello")).isEqualTo("Hi!");
        mockServer.get().verify();
    }
}
