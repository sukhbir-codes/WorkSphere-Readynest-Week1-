package com.worksphere.backend.service;

import com.worksphere.backend.dto.auth.AuthResponse;
import com.worksphere.backend.dto.auth.LoginRequest;
import com.worksphere.backend.dto.auth.RegisterRequest;
import com.worksphere.backend.model.ApprovalStatus;
import com.worksphere.backend.model.Role;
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
        String normalizedEmail = request.email().trim().toLowerCase();
        if (memberRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email is already registered");
        }

        // Fail-closed: self-registration cannot grant ADMIN or immediate login
        Role requestedRole = (request.role() == Role.ADMIN) ? Role.EMPLOYEE : request.role();

        TeamMember member = new TeamMember(
                request.name().trim(),
                normalizedEmail,
                passwordEncoder.encode(request.password()),
                requestedRole,
                request.department().trim()
        );
        member.setApprovalStatus(ApprovalStatus.PENDING);

        TeamMember saved = memberRepository.save(member);
        auditLogService.record(
                saved.getEmail(),
                "REGISTER_PENDING",
                "TeamMember",
                saved.getId(),
                "Registration submitted awaiting admin approval"
        );

        // No JWT issued until approved
        return new AuthResponse(null, saved.getId(), saved.getName(), saved.getEmail(), saved.getRole(), saved.getDepartment());
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        TeamMember member = memberRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!member.isActive()) {
            throw new IllegalArgumentException("Account is inactive");
        }
        if (member.getApprovalStatus() == ApprovalStatus.PENDING) {
            throw new IllegalArgumentException("Your account is awaiting admin approval");
        }
        if (member.getApprovalStatus() == ApprovalStatus.REJECTED) {
            throw new IllegalArgumentException("Your registration request was rejected");
        }

        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, request.password()));

        String token = jwtService.generateToken(member.getEmail(), member.getRole().name());
        return new AuthResponse(token, member.getId(), member.getName(), member.getEmail(), member.getRole(), member.getDepartment());
    }
}