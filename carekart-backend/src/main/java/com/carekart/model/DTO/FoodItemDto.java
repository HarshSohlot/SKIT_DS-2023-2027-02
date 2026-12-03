package com.carekart.model.DTO;





import com.carekart.model.Enum.FoodItemType;
import com.carekart.model.Enum.OilType;
import com.carekart.model.Enum.QuantityUnit;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
public class FoodItemDto {
    private String foodItemName ;
    private FoodItemType foodItemType ;
    private int quantity ;
    private QuantityUnit quantityUnit ;
    private List<String> ingridientsList ;
    private String cookingTime ;
    private OilType oilUsed ;
    private String expiryMinutes;
    private String expiryDate ;
    private byte[] foodPicture ;

    public String getFoodItemName() {
        return foodItemName;
    }

    public FoodItemType getFoodItemType() {
        return foodItemType;
    }

    public int getQuantity() {
        return quantity;
    }

    public QuantityUnit getQuantityUnit() {
        return quantityUnit;
    }

    public List<String> getIngridientsList() {
        return ingridientsList;
    }

    public String getCookingTime() {
        return cookingTime;
    }

    public OilType getOilUsed() {
        return oilUsed;
    }

    public String getExpiryMinutes() {
        return expiryMinutes;
    }

    public String getExpiryDate() {
        return expiryDate;
    }

    public byte[] getFoodPicture() {
        return foodPicture;
    }
}
