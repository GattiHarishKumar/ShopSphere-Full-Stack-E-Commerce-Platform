package com.cart.ecom_proj.security;

import com.cart.ecom_proj.repo.CustomerAccountRepo;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class EnabledAccountFilter extends OncePerRequestFilter {
    private final CustomerAccountRepo accountRepo;

    public EnabledAccountFilter(CustomerAccountRepo accountRepo) {
        this.accountRepo = accountRepo;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null
                && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken)
                && authentication.getPrincipal() instanceof UserDetails userDetails) {
            var account = accountRepo.findByEmailIgnoreCase(userDetails.getUsername());
            boolean stillAuthorized = account.isPresent()
                    && account.get().isEnabled()
                    && authentication.getAuthorities().contains(
                    new SimpleGrantedAuthority("ROLE_" + account.get().getRole().name())
            );
            if (!stillAuthorized) {
                new SecurityContextLogoutHandler().logout(request, response, authentication);
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Account is unavailable.");
                return;
            }
        }
        filterChain.doFilter(request, response);
    }
}
