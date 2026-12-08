package org.example.diplomagradle.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfigurationPage {
    @Bean
    @Order(2)
    public SecurityFilterChain securityFilterChainPage(HttpSecurity httpSecurity) {
        httpSecurity
                .csrf(csrf -> csrf.ignoringRequestMatchers("/login"))
                .authorizeHttpRequests(r -> r
                        .requestMatchers("/css/**", "/webjars/**").permitAll()
                        .requestMatchers("/login", "/register").permitAll()
                        .requestMatchers("/access-denied").permitAll()
                        .requestMatchers(HttpMethod.GET, "/user", "/user/**").authenticated()
                        .requestMatchers("/user", "/user/**").hasRole("ADMIN")
                        .requestMatchers("/role/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/block", "/block/**").authenticated()
                        .requestMatchers("/block", "/block/**").hasRole("ADMIN")
                        .requestMatchers("/metric/*/edit/**").authenticated()
                        .requestMatchers(HttpMethod.GET, "/metric", "/metric/**").authenticated()
                        .requestMatchers("/metric", "/metric/**").hasRole("ADMIN")
                        .requestMatchers("/metric-test-data/**").hasRole("ADMIN")
                        .requestMatchers("/admin", "/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated()
                )
                .exceptionHandling(ex -> ex.accessDeniedPage("/access-denied"))
                .formLogin(form -> form
                        .loginPage("/login")
                        .permitAll()
                        .successHandler((request, response, authentication) -> {
                            String origin = request.getHeader("Origin");
                            if ("http://localhost:5173".equals(origin)) {
                                // React-фронт (Vite Proxy): отдаем 200 OK без редиректа
                                response.setStatus(200);
                                response.setContentType("application/json");
                                response.getWriter().write("{\"success\":true}");
                            } else {
                                // Thymeleaf (MVC): стандартный редирект
                                response.sendRedirect("/");
                            }
                        })
                        .failureHandler((request, response, exception) -> {
                            String origin = request.getHeader("Origin");
                            if ("http://localhost:5173".equals(origin)) {
                                // React-фронт: отдаем 401 JSON
                                response.setStatus(401);
                                response.setContentType("application/json");
                                response.getWriter().write("{\"error\":\"Unauthorized\"}");
                            } else {
                                // Thymeleaf (MVC): стандартный редирект с ошибкой
                                response.sendRedirect("/login?error");
                            }
                        })
                )
                .logout(logout -> logout
                        .logoutUrl("/logout")
                        .logoutSuccessUrl("/login?logout")
                        .deleteCookies("JSESSIONID")
                        .invalidateHttpSession(true)
                        .clearAuthentication(true)
                );
        return httpSecurity.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}