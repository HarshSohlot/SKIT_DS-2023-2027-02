package com.carekart.service;



import CareKart.Exceptions.InvalidCredentialsException;
import CareKart.Exceptions.InvalidUserTypeException;
import CareKart.Exceptions.ResourceNotFoundException;
import CareKart.Model.Donor;
import CareKart.Model.Receiver;
import CareKart.Repository.DonorRepository;
import CareKart.Repository.ReceiverRepository;

import org.springframework.beans.factory.annotation.Autowired;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.data.redis.core.StringRedisTemplate;

import java.security.SecureRandom;
import java.util.concurrent.TimeUnit;

@Service
@Slf4j
public class PasswordRelatedService {
    @Autowired
    private EmailService emailService;

    @Autowired
    private DonorRepository donorRepository;

    @Autowired
    private ReceiverRepository receiverRepository;

    @Autowired
    private StringRedisTemplate redisTemplate;
    @Autowired
    private PasswordEncoder passwordEncoder ;

    private final SecureRandom secureRandom = new SecureRandom();

    // forgot password reset
    public String sendOtpForPasswordChange(String userId, String userType) {
        if (userId == null || userId.isBlank() || userType == null || userType.isBlank() ) {
            throw new InvalidCredentialsException("userId and userType can't be null");
        }
        if (userType.trim().toUpperCase().equals("DONOR")) {
            Donor donor = donorRepository.findByDonorId(userId).orElseThrow(
                    () -> new ResourceNotFoundException("No donor found for donor Id : " + userId)
            );

            String otp = generateOtp();
            String subject = "CareKart - Password Change Verification";
            String body = """
                    Hello %s,
                    
                    We received a request to change your CareKart password.
                    
                    Your OTP is: %s
                    
                    This OTP is valid for 5 minutes. Do not share it with anyone.
                    
                    If you did not request this password change, please ignore
                    this email and secure your account if necessary.
                    
                    Regards,
                    CareKart Team
                    """.formatted(donor.getDonorName(), otp);

            sendMail(donor.getEmail(), subject, body);
            saveToRedis(donor.getDonorId(), userType, otp);
            return donor.getEmail() ;
        } else if (userType.trim().toUpperCase().equals("RECEIVER")) {
            Receiver receiver = receiverRepository.findByReceiverId(userId).orElseThrow(
                    () -> new ResourceNotFoundException("No receiver found for receiver Id : " + userId)
            );
            String otp = generateOtp();
            String subject = "CareKart - Password Change Verification";
            String body = """
                    Hello %s,
                    
                    We received a request to change your CareKart password.
                    
                    Your OTP is: %s
                    
                    This OTP is valid for 5 minutes. Do not share it with anyone.
                    
                    If you did not request this password change, please ignore
                    this email and secure your account if necessary.
                    
                    Regards,
                    CareKart Team
                    """.formatted(receiver.getReceiverName(), otp);

            sendMail(receiver.getEmail(), subject, body);
            saveToRedis(receiver.getReceiverId(),userType,otp);
            return receiver.getEmail() ;
        } else {
            throw new InvalidUserTypeException(
                    "Only Donors and Receivers can change password"
            );
        }
    }

    // update password
    public void updatePassword(String userId, String userType, String otp, String updatedPassword){
        if ( userId == null || userId.isBlank() || userType == null || userType.isBlank()) {
            throw new InvalidCredentialsException("userId and userType can't be null");
        }
        String key = "password_reset:otp:" + userType.trim().toUpperCase() + userId ;
        if(!verifyOtp(otp , key)){
            throw new InvalidCredentialsException(
                    "Invalid OTP provided for password update"
            );
        }
        try{
            if(userType.trim().equalsIgnoreCase("DONOR")){
                Donor donor = donorRepository.findByDonorId(userId).orElseThrow(
                        () -> new ResourceNotFoundException(
                                "No donor found for id : " + userId
                        )
                );

                donor.setPassword(passwordEncoder.encode(updatedPassword));
                donorRepository.save(donor) ;
            }
            else if(userType.trim().equalsIgnoreCase("RECEIVER")){
                Receiver receiver = receiverRepository.findByReceiverId(userId).orElseThrow(
                        () -> new ResourceNotFoundException(
                                "No receiver found for id : " + userId
                        )
                );

                receiver.setPassword(passwordEncoder.encode(updatedPassword));
                receiverRepository.save(receiver) ;
            }
            else{
                throw new InvalidUserTypeException(
                        "Update password only available for DONOR and RECEIVER"
                );
            }
            deleteFromRedis(key);
        }catch(Exception e){
            throw new RuntimeException(e.getMessage()) ;
        }
    }


    // verify otp
    private boolean verifyOtp(String otp , String key) {
        String storedOtp = getValueFromRedis(key);
        if(storedOtp != null && storedOtp.equals(otp.trim())){
            return true ;
        }
        else return false ;
    }

    private String generateOtp() {
        return String.format("%06d", secureRandom.nextInt(1_000_000));
    }

    private void sendMail(String emailAddress, String subject, String body) {
        emailService.sendMail(emailAddress, subject, body);
    }

    private void saveToRedis(String userId, String userType, String otp) {
        String key = "password_reset:otp:" + userType.trim().toUpperCase() + userId;
        redisTemplate.opsForValue().set(key, otp, 5, TimeUnit.MINUTES);
    }

    private void deleteFromRedis(String key) {
        redisTemplate.delete(key);
    }

    private String getValueFromRedis(String key) {
        return redisTemplate.opsForValue().get(key);
    }

}
