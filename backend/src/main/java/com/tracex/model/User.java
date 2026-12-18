package com.tracex.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "users")
public class User {

    @Id
    private String id;

    @Indexed(unique = true)
    private String username;

    @JsonIgnore
    private String passwordHash;

    private String name;
    private String email;
    private String phone;
    private Role role;

    private boolean isSuperAdmin = false;
    private boolean isActive = true;
    private boolean isDeleted = false;
    private long tokenVersion = 0L;
    private boolean synthetic = false;
    private boolean demo = false; // public read-only demo account: the backend refuses every change it asks for

    private boolean emailVerified = false;

    @JsonIgnore
    private String otpCode; // SHA-256 hashed

    private Instant otpExpiry;
    private int otpAttempts = 0;
    private String otpPurpose; // "ACTIVATION" or "PASSWORD_RESET"; an OTP is only accepted by its own endpoint
    private Instant otpLockedUntil; // set when otpAttempts reaches the limit; attempts reset once it passes

    private Preferences preferences; // display settings synced across devices (Phase 9)

    // Google sign-in (Phase 11). Unique when set; absent (not null) when unlinked, so sparse works.
    @Indexed(unique = true, sparse = true)
    private String googleEmail;
    private Instant googleLinkedAt;

    @JsonIgnore
    private String resetToken; // SHA-256 hashed

    private Instant resetTokenExpiry;

    private String deletedBy;
    private Instant deletedAt;
    private String deleteNote;

    private String promotedBy;
    private Instant promotedAt;
    private Role previousRole;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public User() {
    }

    public User(String username, String passwordHash, String name, String email, Role role, boolean isSuperAdmin) {
        this.username = username != null ? username.toLowerCase().trim() : null;
        this.passwordHash = passwordHash;
        this.name = name;
        this.email = email;
        this.role = role;
        this.isSuperAdmin = isSuperAdmin;
        this.isActive = true;
        this.isDeleted = false;
        this.tokenVersion = 0L;
        this.synthetic = false;
        this.emailVerified = false;
        this.otpAttempts = 0;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username != null ? username.toLowerCase().trim() : null;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public boolean isSuperAdmin() {
        return isSuperAdmin;
    }

    public void setSuperAdmin(boolean superAdmin) {
        this.isSuperAdmin = superAdmin;
    }

    public boolean isActive() {
        return isActive;
    }

    public void setActive(boolean active) {
        this.isActive = active;
    }

    public boolean isDeleted() {
        return isDeleted;
    }

    public void setDeleted(boolean deleted) {
        this.isDeleted = deleted;
    }

    public long getTokenVersion() {
        return tokenVersion;
    }

    public void setTokenVersion(long tokenVersion) {
        this.tokenVersion = tokenVersion;
    }

    public boolean isSynthetic() {
        return synthetic;
    }

    public void setSynthetic(boolean synthetic) {
        this.synthetic = synthetic;
    }

    public boolean isDemo() {
        return demo;
    }

    public void setDemo(boolean demo) {
        this.demo = demo;
    }

    public boolean isEmailVerified() {
        return emailVerified;
    }

    public void setEmailVerified(boolean emailVerified) {
        this.emailVerified = emailVerified;
    }

    public String getOtpCode() {
        return otpCode;
    }

    public void setOtpCode(String otpCode) {
        this.otpCode = otpCode;
    }

    public Instant getOtpExpiry() {
        return otpExpiry;
    }

    public void setOtpExpiry(Instant otpExpiry) {
        this.otpExpiry = otpExpiry;
    }

    public int getOtpAttempts() {
        return otpAttempts;
    }

    public void setOtpAttempts(int otpAttempts) {
        this.otpAttempts = otpAttempts;
    }

    public String getGoogleEmail() {
        return googleEmail;
    }

    public void setGoogleEmail(String googleEmail) {
        this.googleEmail = googleEmail;
    }

    public Instant getGoogleLinkedAt() {
        return googleLinkedAt;
    }

    public void setGoogleLinkedAt(Instant googleLinkedAt) {
        this.googleLinkedAt = googleLinkedAt;
    }

    public Preferences getPreferences() {
        return preferences;
    }

    public void setPreferences(Preferences preferences) {
        this.preferences = preferences;
    }

    /** Display preferences (SPEC §4 `preferences.{mode, palette, accent}` plus showPageImages). */
    public static class Preferences {
        private String mode = "system";
        private String palette = "editorial";
        private String accent = "auto";
        private boolean showPageImages = true;

        public String getMode() { return mode; }
        public void setMode(String mode) { this.mode = mode; }
        public String getPalette() { return palette; }
        public void setPalette(String palette) { this.palette = palette; }
        public String getAccent() { return accent; }
        public void setAccent(String accent) { this.accent = accent; }
        public boolean isShowPageImages() { return showPageImages; }
        public void setShowPageImages(boolean showPageImages) { this.showPageImages = showPageImages; }
    }

    public String getOtpPurpose() {
        return otpPurpose;
    }

    public void setOtpPurpose(String otpPurpose) {
        this.otpPurpose = otpPurpose;
    }

    public Instant getOtpLockedUntil() {
        return otpLockedUntil;
    }

    public void setOtpLockedUntil(Instant otpLockedUntil) {
        this.otpLockedUntil = otpLockedUntil;
    }

    public String getResetToken() {
        return resetToken;
    }

    public void setResetToken(String resetToken) {
        this.resetToken = resetToken;
    }

    public Instant getResetTokenExpiry() {
        return resetTokenExpiry;
    }

    public void setResetTokenExpiry(Instant resetTokenExpiry) {
        this.resetTokenExpiry = resetTokenExpiry;
    }

    public String getDeletedBy() {
        return deletedBy;
    }

    public void setDeletedBy(String deletedBy) {
        this.deletedBy = deletedBy;
    }

    public Instant getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(Instant deletedAt) {
        this.deletedAt = deletedAt;
    }

    public String getDeleteNote() {
        return deleteNote;
    }

    public void setDeleteNote(String deleteNote) {
        this.deleteNote = deleteNote;
    }

    public String getPromotedBy() {
        return promotedBy;
    }

    public void setPromotedBy(String promotedBy) {
        this.promotedBy = promotedBy;
    }

    public Instant getPromotedAt() {
        return promotedAt;
    }

    public void setPromotedAt(Instant promotedAt) {
        this.promotedAt = promotedAt;
    }

    public Role getPreviousRole() {
        return previousRole;
    }

    public void setPreviousRole(Role previousRole) {
        this.previousRole = previousRole;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
