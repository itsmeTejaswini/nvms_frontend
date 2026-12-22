package com.bel.nvms.auth.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.bel.nvms.auth.security.CustomAccessDeniedHandler;
import com.bel.nvms.auth.security.CustomAuthenticationEntryPoint;
import com.bel.nvms.auth.security.JwtAuthenticationFilter;

import lombok.NonNull;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean SecurityFilterChain securityFilterChain(HttpSecurity http, 
            CustomAuthenticationEntryPoint authenticationEntryPoint,
            CustomAccessDeniedHandler accessDeniedHandler) throws Exception {
        http
           //Disable CSRF for API testing (you can re-enable later)
           .csrf(csrf -> csrf.disable())
           //Allow CORS (React Front-end)
           .cors(cors -> {})
           .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
           .exceptionHandling(exceptions -> exceptions
                   .authenticationEntryPoint(authenticationEntryPoint) // Handles 401
                   .accessDeniedHandler(accessDeniedHandler)           // Handles 403
               )
           //Allow all requests under /api/auth//**
           .authorizeHttpRequests(auth -> auth
        		// Public Auth endpoints & Swagger UI
               .requestMatchers("/api/v1/auth/login", "/api/v1/auth/forgot-password", "/api/v1/auth/refresh", "/swagger-ui/**", "/v3/api-docs/**", "/swagger-ui.html").permitAll()
               // Exclude logout from permitAll so it requires a valid JWT token
               .requestMatchers("/api/v1/auth/**", "/api/v1/auth/logout").authenticated()
               // Role-protected endpoints
               .requestMatchers("/api/v1/master/**").hasAnyRole("SUPERADMIN", "ADMIN", "PROJECT_MANAGER")
               .anyRequest().authenticated()
               //Everything else forbidden by default
               //.anyRequest().denyAll()
            )
           .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
            
        return http.build();
    }

    @Bean PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
    
  //CORS Config (to allow React Localhost frontend
  	@Bean WebMvcConfigurer corsConfigurer() {
  		return new WebMvcConfigurer() {
  			@Override
  	        public void addCorsMappings(@NonNull CorsRegistry registry) {
  	            registry.addMapping("/api/v1/**")
  	                .allowedOrigins("http://localhost:5173", "http://172.195.120.180:5173/","http://172.195.120.210:5173/" ) // React (Vite) dev server
//  	                .allowedOrigins("http://localhost:5173") // React (Vite) dev server
  	                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
  	                .allowedHeaders("*") // Crucial for allowing the Authorization header
  	                .allowCredentials(true);
  	        }
  		};
  	}
}