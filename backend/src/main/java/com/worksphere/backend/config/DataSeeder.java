package com.worksphere.backend.config;

import com.worksphere.backend.model.Role;
import com.worksphere.backend.model.TeamMember;
import com.worksphere.backend.repository.TeamMemberRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedUsers(TeamMemberRepository repo, PasswordEncoder encoder) {
        return args -> {
            if (repo.count() == 0) {
                repo.saveAll(List.of(
                        new TeamMember("Admin User", "admin@worksphere.io", encoder.encode("admin123"), Role.ADMIN, "Operations"),
                        new TeamMember("Sukhbir Singh", "sukhbir@worksphere.io", encoder.encode("manager123"), Role.MANAGER, "Engineering"),
                        new TeamMember("Priya Patel", "priya@worksphere.io", encoder.encode("employee123"), Role.EMPLOYEE, "Frontend")
                ));
            }
        };
    }
}