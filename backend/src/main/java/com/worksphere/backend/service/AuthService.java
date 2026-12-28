package com.worksphere.backend.service;

import com.worksphere.backend.dto.auth.AuthResponse;
import com.worksphere.backend.dto.auth.LoginRequest;
import com.worksphere.backend.dto.auth.RegisterRequest;
import com.worksphere.backend.model.TeamMember;
import com.worksphere.backend.repository.TeamMemberRepository;
import com.worksphere.backend.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final TeamMemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final AuditLogService auditLogService;

    public AuthService(
            TeamMemberRepository memberRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            AuditLogService auditLogService
    ) {
        this.memberRepository = memberRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (memberRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        TeamMember member = new TeamMember(
                request.name(),
                request.email().toLowerCase(),
                passwordEncoder.encode(request.password()),
                request.role(),
                request.department()
        );
        TeamMember saved = memberRepository.save(member);
        auditLogService.record(saved.getEmail(), "REGISTER", "TeamMember", saved.getId(), "New account created");

        String token = jwtService.generateToken(saved.getEmail(), saved.getRole().name());
        return new AuthResponse(token, saved.getId(), saved.getName(), saved.getEmail(), saved.getRole(), saved.getDepartment());
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, request.password()));

        TeamMember member = memberRepository.findByEmail(email)
                .filter(TeamMember::isActive)
                .orElseThrow(() -> new IllegalArgumentException("Account is inactive or not found"));

        String token = jwtService.generateToken(member.getEmail(), member.getRole().name());
        return new AuthResponse(token, member.getId(), member.getName(), member.getEmail(), member.getRole(), member.getDepartment());
    }
}