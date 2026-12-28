package com.worksphere.backend.security;

import com.worksphere.backend.model.TeamMember;
import com.worksphere.backend.repository.TeamMemberRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final TeamMemberRepository memberRepository;

    public CustomUserDetailsService(TeamMemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        TeamMember member = memberRepository.findByEmail(email)
                .filter(TeamMember::isActive)
                .orElseThrow(() -> new UsernameNotFoundException("Active user not found: " + email));

        return new User(
                member.getEmail(),
                member.getPasswordHash(),
                List.of(new SimpleGrantedAuthority("ROLE_" + member.getRole().name()))
        );
    }
}