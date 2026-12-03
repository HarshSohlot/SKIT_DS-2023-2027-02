package com.carekart.service;


import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {
    private final JavaMailSender javaMailSender;

    public EmailService(JavaMailSender javaMailSender) {
        this.javaMailSender = javaMailSender;
    }

    public void sendMail(String email ,String subject, String body){
        SimpleMailMessage message = new SimpleMailMessage() ;
        message.setTo(email) ;
        message.setSubject(subject) ;
        message.setText(body) ;

        javaMailSender.send(message) ;
    }
}
