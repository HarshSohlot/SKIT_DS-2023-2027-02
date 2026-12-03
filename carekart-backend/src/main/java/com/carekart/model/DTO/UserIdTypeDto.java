package com.carekart.model.DTO;



import lombok.NoArgsConstructor;

@NoArgsConstructor
public class UserIdTypeDto {
    private String userId ;
    private String userType ;

    public UserIdTypeDto(String userId, String userType) {
        this.userId = userId;
        this.userType = userType;
    }

    public String getUserId() {
        return userId;
    }

    public String getUserType() {
        return userType;
    }
}
