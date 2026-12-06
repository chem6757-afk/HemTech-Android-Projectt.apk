package com.hemtech.uttarakhand.data.repository

import android.app.Activity
import com.google.firebase.FirebaseException
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.PhoneAuthCredential
import com.google.firebase.auth.PhoneAuthOptions
import com.google.firebase.auth.PhoneAuthProvider
import com.google.firebase.firestore.FirebaseFirestore
import com.hemtech.uttarakhand.data.model.Course
import com.hemtech.uttarakhand.data.model.LiveClass
import com.hemtech.uttarakhand.data.model.PaymentTransaction
import com.hemtech.uttarakhand.data.model.StudentProfile
import com.hemtech.uttarakhand.data.model.Subject
import com.hemtech.uttarakhand.data.model.TestSeries
import kotlinx.coroutines.tasks.await
import java.util.concurrent.TimeUnit

class HemTechRepository(
    private val auth: FirebaseAuth = FirebaseAuth.getInstance(),
    private val db: FirebaseFirestore = FirebaseFirestore.getInstance()
) {
    fun sendMobileOtp(
        phoneNumber: String,
        activity: Activity,
        onCodeSent: (verificationId: String) -> Unit,
        onVerified: (PhoneAuthCredential) -> Unit,
        onError: (String) -> Unit
    ) {
        val options = PhoneAuthOptions.newBuilder(auth)
            .setPhoneNumber(phoneNumber)
            .setTimeout(60L, TimeUnit.SECONDS)
            .setActivity(activity)
            .setCallbacks(object : PhoneAuthProvider.OnVerificationStateChangedCallbacks() {
                override fun onVerificationCompleted(credential: PhoneAuthCredential) {
                    onVerified(credential)
                }

                override fun onVerificationFailed(e: FirebaseException) {
                    onError(e.localizedMessage ?: "OTP verification failed")
                }

                override fun onCodeSent(
                    verificationId: String,
                    token: PhoneAuthProvider.ForceResendingToken
                ) {
                    onCodeSent(verificationId)
                }
            })
            .build()
        PhoneAuthProvider.verifyPhoneNumber(options)
    }

    suspend fun verifyMobileOtp(verificationId: String, code: String): Result<Unit> = runCatching {
        val credential = PhoneAuthProvider.getCredential(verificationId, code)
        auth.signInWithCredential(credential).await()
        Unit
    }

    suspend fun sendEmailVerificationLink(email: String, password: String): Result<Unit> = runCatching {
        val result = auth.createUserWithEmailAndPassword(email, password).await()
        result.user?.sendEmailVerification()?.await()
        Unit
    }

    suspend fun checkEmailVerified(): Boolean {
        val user = auth.currentUser ?: return false
        user.reload().await()
        return user.isEmailVerified
    }

    suspend fun saveStudentProfile(profile: StudentProfile): Result<StudentProfile> = runCatching {
        val uid = auth.currentUser?.uid ?: throw IllegalStateException("Not authenticated")
        val studentId = if (profile.studentId.isBlank()) {
            "HT-UK-2026-${(1000..9999).random()}"
        } else {
            profile.studentId
        }
        val finalized = profile.copy(uid = uid, studentId = studentId, role = "student")
        db.collection("students").document(uid).set(finalized).await()
        finalized
    }

    suspend fun fetchSubjects(): List<Subject> {
        val snap = db.collection("subjects").get().await()
        return snap.toObjects(Subject::class.java)
    }

    suspend fun fetchCourses(): List<Course> {
        val snap = db.collection("courses").get().await()
        return snap.toObjects(Course::class.java)
    }

    suspend fun fetchLiveClasses(): List<LiveClass> {
        val snap = db.collection("live_classes").get().await()
        return snap.toObjects(LiveClass::class.java)
    }

    suspend fun fetchTests(): List<TestSeries> {
        val snap = db.collection("tests").get().await()
        return snap.toObjects(TestSeries::class.java)
    }

    suspend fun fetchPayments(studentId: String): List<PaymentTransaction> {
        val snap = db.collection("payments")
            .whereEqualTo("studentId", studentId)
            .get()
            .await()
        return snap.toObjects(PaymentTransaction::class.java)
    }
}
