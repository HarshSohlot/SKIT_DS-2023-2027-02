package com.harsh.carekart20

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.harsh.carekart20.ui.theme.EmeraldContainer

@Composable
fun SplashScreen(){
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(color = EmeraldContainer),
        contentAlignment = Alignment.Center
    ){
        Image(
            painter = painterResource(
                id = R.drawable.carekart_logo
            ),
            contentDescription = "CareKart Logo",
            modifier = Modifier
                .size(240.dp),
            contentScale = ContentScale.Fit
        )
    }
}