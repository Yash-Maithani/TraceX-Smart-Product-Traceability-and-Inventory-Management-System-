package com.tracex;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tracex.model.Role;
import com.tracex.model.User;
import com.tracex.repository.UserRepository;
import com.tracex.security.RateLimiter;
import com.tracex.service.SeedRunner;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * The public demo account can sign in and read, but the backend refuses every change it asks
 * for and every page that lists real people.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = "tracex.demo.password=" + DemoAccountTests.DEMO_PASSWORD)
class DemoAccountTests {

    static final String DEMO_PASSWORD = "Demo-Test-Pass-2026";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private SeedRunner seedRunner;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RateLimiter rateLimiter;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        rateLimiter.resetAll();
        seedRunner.run();
    }

    @AfterEach
    void tearDown() {
        // Other test classes count the seeded users, so the demo account must not outlive this class
        userRepository.findByUsername(SeedRunner.DEMO_USERNAME).ifPresent(userRepository::delete);
        rateLimiter.resetAll();
    }

    private String signIn(String username, String password) throws Exception {
        String body = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("username", username, "password", password))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode root = objectMapper.readTree(body);
        return root.path("data").path("token").asText();
    }

    @Test
    @DisplayName("Seeding creates the demo account as a read-only manager with its own password")
    void seedsDemoAccount() {
        User demo = userRepository.findByUsername(SeedRunner.DEMO_USERNAME).orElseThrow();
        assertThat(demo.isDemo()).isTrue();
        assertThat(demo.getRole()).isEqualTo(Role.MANAGER);
        assertThat(demo.isSuperAdmin()).isFalse();
        assertThat(demo.isActive()).isTrue();
    }

    @Test
    @DisplayName("The demo account can read batches, the dispatch queue and the dashboard")
    void demoCanRead() throws Exception {
        String token = "Bearer " + signIn("demo", DEMO_PASSWORD);
        mockMvc.perform(get("/api/v1/auth/me").header("Authorization", token)).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/batches").header("Authorization", token)).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/dispatch/fefo").header("Authorization", token)).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/dashboard/summary").header("Authorization", token)).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/inspections").header("Authorization", token)).andExpect(status().isOk());
    }

    @Test
    @DisplayName("The backend refuses every change the demo account asks for")
    void demoCannotWrite() throws Exception {
        String token = "Bearer " + signIn("demo", DEMO_PASSWORD);
        mockMvc.perform(post("/api/v1/batches").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("DEMO_READ_ONLY"));
        mockMvc.perform(patch("/api/v1/auth/me/settings").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"mode\":\"dark\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("DEMO_READ_ONLY"));
        mockMvc.perform(post("/api/v1/auth/me/change-password").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/auth/me/logout-all").header("Authorization", token))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/v1/batches/any-id").header("Authorization", token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("DEMO_READ_ONLY"));

        // Nothing changed: the same token still works, so sign-out-everywhere was not applied
        mockMvc.perform(get("/api/v1/auth/me").header("Authorization", token)).andExpect(status().isOk());
    }

    @Test
    @DisplayName("The demo account may run the read-only AI features but not the AI form filler")
    void demoMayUseReadOnlyAi() throws Exception {
        String token = "Bearer " + signIn("demo", DEMO_PASSWORD);
        // The filter lets these through; with no AI key in tests the facts still come back
        mockMvc.perform(post("/api/v1/ai/dispatch-audit").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(result -> assertThat(result.getResponse().getContentAsString()).doesNotContain("DEMO_READ_ONLY"));
        mockMvc.perform(post("/api/v1/ai/ask").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"question\":\"jam batches\"}"))
                .andExpect(result -> assertThat(result.getResponse().getContentAsString()).doesNotContain("DEMO_READ_ONLY"));
        mockMvc.perform(post("/api/v1/ai/inspection-draft").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("DEMO_READ_ONLY"));
    }

    @Test
    @DisplayName("The demo account cannot read the pages that list real people")
    void demoCannotReadPeople() throws Exception {
        String token = "Bearer " + signIn("demo", DEMO_PASSWORD);
        for (String path : new String[]{"/api/v1/auth/users", "/api/v1/auth/requests",
                "/api/v1/auth/directory", "/api/v1/batches/inspectors"}) {
            mockMvc.perform(get(path).header("Authorization", token))
                    .andExpect(status().isForbidden())
                    .andExpect(jsonPath("$.code").value("DEMO_READ_ONLY"));
        }
    }
}
