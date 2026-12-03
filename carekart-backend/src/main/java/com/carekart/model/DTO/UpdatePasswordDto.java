package com.carekart.model.DTO;



import lombok.NoArgsConstructor;

@NoArgsConstructor
public class UpdatePasswordDto {
    private String userId ;
    private String userType ;
    private String otp ;
    private String updatedPassword ;

    public UpdatePasswordDto(String userId, String userType, String otp, String updatedPassword) {
        this.userId = userId;
        this.userType = userType;
        this.otp = otp;
        this.updatedPassword = updatedPassword;
    }

    public String getUserId() {
        return userId;
    }

    public String getUserType() {
        return userType;
    }

    public String getOtp() {
        return otp;
    }

    public String getUpdatedPassword() {
        return updatedPassword;
    }
}
