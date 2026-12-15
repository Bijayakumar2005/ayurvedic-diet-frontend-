package com.ayurdiet.controller;

import java.util.Map;
import java.util.Objects;

final class RequestFields {
    private RequestFields() {}

    static String text(Map<String, String> body, String key) {
        return Objects.toString(body.get(key), "");
    }
}
