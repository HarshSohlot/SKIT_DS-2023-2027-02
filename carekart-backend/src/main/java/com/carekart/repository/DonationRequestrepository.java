package com.carekart.repository;





import com.carekart.model.DonationRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface DonationRequestRepository extends MongoRepository<DonationRequest, String> {
    Optional<DonationRequest> findByDonationRequestId(String donationRequestId) ;
}
