package com.project.StudentSharingPortal.Services;

import com.project.StudentSharingPortal.Controller.NotificationController;
import com.project.StudentSharingPortal.Services.LiveNotifications.Changed;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.support.AbstractPlatformTransactionManager;
import org.springframework.transaction.support.DefaultTransactionStatus;
import org.springframework.transaction.support.TransactionTemplate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;

/** What a browser reads on its open line. */
class LiveNotificationsTest {

    @EnableTransactionManagement
    static class Transactions {}

    /** A database that is always fine. */
    private final TransactionTemplate transaction = new TransactionTemplate(new AbstractPlatformTransactionManager() {
        @Override protected Object doGetTransaction() { return this; }
        @Override protected void doBegin(Object transaction, TransactionDefinition definition) {}
        @Override protected void doCommit(DefaultTransactionStatus status) {}
        @Override protected void doRollback(DefaultTransactionStatus status) {}
    });

    private AnnotationConfigApplicationContext app;
    private MockMvc website;

    @BeforeEach
    void setUp() {
        app = new AnnotationConfigApplicationContext(Transactions.class, LiveNotifications.class);
        NotificationController controller = new NotificationController();
        ReflectionTestUtils.setField(controller, "liveNotifications", app.getBean(LiveNotifications.class));
        website = MockMvcBuilders.standaloneSetup(controller)
                .setCustomArgumentResolvers(new AuthenticationPrincipalArgumentResolver()).build();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
        app.close();
    }

    private MockHttpServletResponse connect(String email) throws Exception {
        SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken(
                User.withUsername(email).password("").roles("STUDENT").build(), null));
        return website.perform(get("/api/notifications/live"))
                .andExpect(request().asyncStarted()).andReturn().getResponse();
    }

    private static void assertHeard(int times, MockHttpServletResponse line) {
        assertEquals("event:changed\ndata:\n\n".repeat(times), new String(line.getContentAsByteArray()));
    }

    @Test
    void everyDeviceOfThePersonHearsOfAChangeAndNobodyElse() throws Exception {
        MockHttpServletResponse laptop = connect("asha@test.com");
        MockHttpServletResponse phone = connect("asha@test.com");
        MockHttpServletResponse someoneElse = connect("ravi@test.com");
        assertHeard(1, laptop);

        transaction.executeWithoutResult(status -> app.publishEvent(new Changed("asha@test.com")));

        assertHeard(2, laptop);
        assertHeard(2, phone);
        assertHeard(1, someoneElse);
    }

    @Test
    void aChangeIsToldOnceItIsSaved() throws Exception {
        MockHttpServletResponse line = connect("asha@test.com");

        transaction.executeWithoutResult(status -> {
            app.publishEvent(new Changed("asha@test.com"));
            assertHeard(1, line);
        });
        assertHeard(2, line);

        transaction.executeWithoutResult(status -> {
            app.publishEvent(new Changed("asha@test.com"));
            status.setRollbackOnly();
        });
        assertHeard(2, line);
    }
}
