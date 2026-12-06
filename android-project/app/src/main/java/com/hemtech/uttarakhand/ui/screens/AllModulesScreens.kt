package com.hemtech.uttarakhand.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.hemtech.uttarakhand.ui.theme.HemTechBackground
import com.hemtech.uttarakhand.ui.theme.HemTechDarkNavy
import com.hemtech.uttarakhand.ui.theme.HemTechPrimaryBlue
import com.hemtech.uttarakhand.ui.theme.HemTechSecondaryOrange
import com.hemtech.uttarakhand.ui.viewmodel.HemTechUiState

@Composable
fun SubjectsScreen(uiState: HemTechUiState, onBack: () -> Unit) {
    Column(modifier = Modifier.fillMaxSize().background(HemTechBackground).padding(16.dp)) {
        TextButton(onClick = onBack) { Text("← Back") }
        Text(
            if (uiState.language == "hi") "सभी विषय (11)" else "All Subjects (11)",
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            color = HemTechDarkNavy
        )
        LazyColumn(contentPadding = PaddingValues(vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(uiState.subjects) { subject ->
                Card(shape = RoundedCornerShape(16.dp), colors = CardDefaults.cardColors(containerColor = Color.White)) {
                    Column(Modifier.padding(16.dp).fillMaxWidth()) {
                        Text(if (uiState.language == "hi") subject.nameHi else subject.nameEn, fontWeight = FontWeight.Bold, color = HemTechDarkNavy)
                        Spacer(Modifier.height(6.dp))
                        LinearProgressIndicator(
                            progress = { subject.progressPercent / 100f },
                            color = HemTechSecondaryOrange,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun CourseListScreen(uiState: HemTechUiState, onBack: () -> Unit) {
    Column(modifier = Modifier.fillMaxSize().background(HemTechBackground).padding(16.dp)) {
        TextButton(onClick = onBack) { Text("← Back") }
        Text(
            if (uiState.language == "hi") "उत्तराखंड प्रतियोगी कोर्स" else "Uttarakhand Competitive Courses",
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            color = HemTechDarkNavy
        )
        LazyColumn(contentPadding = PaddingValues(vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(uiState.courses) { course ->
                Card(shape = RoundedCornerShape(16.dp), colors = CardDefaults.cardColors(containerColor = Color.White)) {
                    Column(Modifier.padding(16.dp).fillMaxWidth()) {
                        Text(if (uiState.language == "hi") course.nameHi else course.nameEn, fontWeight = FontWeight.Bold, color = HemTechDarkNavy)
                        Text("${course.duration} · ₹${course.discountFee}", color = HemTechPrimaryBlue, fontSize = 13.sp)
                    }
                }
            }
        }
    }
}

@Composable
fun RegistrationScreen(onBack: () -> Unit) {
    var fullName by remember { mutableStateOf("") }
    var mobile by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var otpCode by remember { mutableStateOf("") }

    Column(modifier = Modifier.fillMaxSize().background(HemTechBackground).padding(20.dp)) {
        TextButton(onClick = onBack) { Text("← Back") }
        Text("छात्र पंजीकरण / Student Registration", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = HemTechDarkNavy)
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(value = fullName, onValueChange = { fullName = it }, label = { Text("Full Name *") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(value = mobile, onValueChange = { mobile = it }, label = { Text("Mobile Number *") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text("Email Address *") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(value = otpCode, onValueChange = { otpCode = it }, label = { Text("Mobile OTP") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(14.dp))
        Button(
            onClick = { /* Trigger Firebase PhoneAuth + Email Verification in HemTechRepository */ },
            colors = ButtonDefaults.buttonColors(containerColor = HemTechSecondaryOrange),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Send Real OTP & Verify")
        }
    }
}

@Composable
fun LiveClassesScreen(uiState: HemTechUiState) {
    LazyColumn(modifier = Modifier.fillMaxSize().background(HemTechBackground).padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(uiState.liveClasses) { lc ->
            Card(shape = RoundedCornerShape(16.dp), colors = CardDefaults.cardColors(containerColor = Color.White)) {
                Column(Modifier.padding(16.dp).fillMaxWidth()) {
                    Text(if (uiState.language == "hi") lc.titleHi else lc.titleEn, fontWeight = FontWeight.Bold, color = HemTechDarkNavy)
                    Text("${lc.teacherName} · ${lc.scheduleTime}", fontSize = 13.sp, color = Color(0xFF526384))
                }
            }
        }
    }
}

@Composable
fun OnlineTestsScreen(uiState: HemTechUiState) {
    LazyColumn(modifier = Modifier.fillMaxSize().background(HemTechBackground).padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(uiState.tests) { test ->
            Card(shape = RoundedCornerShape(16.dp), colors = CardDefaults.cardColors(containerColor = Color.White)) {
                Column(Modifier.padding(16.dp).fillMaxWidth()) {
                    Text(if (uiState.language == "hi") test.titleHi else test.titleEn, fontWeight = FontWeight.Bold, color = HemTechDarkNavy)
                    Text("${test.questions.size} MCQs · ${test.durationSeconds / 60} min", fontSize = 13.sp, color = HemTechPrimaryBlue)
                }
            }
        }
    }
}

@Composable
fun FeesScreen(uiState: HemTechUiState) {
    LazyColumn(modifier = Modifier.fillMaxSize().background(HemTechBackground).padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(uiState.payments) { txn ->
            Card(shape = RoundedCornerShape(16.dp), colors = CardDefaults.cardColors(containerColor = Color.White)) {
                Column(Modifier.padding(16.dp).fillMaxWidth()) {
                    Text(txn.courseName, fontWeight = FontWeight.Bold, color = HemTechDarkNavy)
                    Text("Paid: ₹${txn.paidAmount} / ₹${txn.totalFee} · ${txn.status}", fontSize = 13.sp, color = HemTechPrimaryBlue)
                }
            }
        }
    }
}

@Composable
fun ProfileScreen(uiState: HemTechUiState) {
    Column(modifier = Modifier.fillMaxSize().background(HemTechBackground).padding(20.dp)) {
        Text("छात्र प्रोफ़ाइल / Student Profile", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = HemTechDarkNavy)
        Spacer(Modifier.height(12.dp))
        Card(shape = RoundedCornerShape(16.dp), colors = CardDefaults.cardColors(containerColor = Color.White)) {
            Column(Modifier.padding(16.dp).fillMaxWidth()) {
                Text(uiState.student?.fullName ?: "Guest Student", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                Text("Student ID: ${uiState.student?.studentId ?: "Not Registered"}", color = HemTechPrimaryBlue)
                Text("Target Exam: ${uiState.student?.targetExam ?: "Uttarakhand PCS"}")
            }
        }
    }
}
