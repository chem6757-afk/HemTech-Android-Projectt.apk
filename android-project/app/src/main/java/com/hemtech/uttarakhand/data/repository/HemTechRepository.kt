package com.hemtech.uttarakhand.data.repository

import android.app.Activity
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseException
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.PhoneAuthCredential
import com.google.firebase.auth.PhoneAuthOptions
import com.google.firebase.auth.PhoneAuthProvider
import com.google.firebase.firestore.FirebaseFirestore
import com.hemtech.uttarakhand.data.model.Chapter
import com.hemtech.uttarakhand.data.model.Course
import com.hemtech.uttarakhand.data.model.LiveClass
import com.hemtech.uttarakhand.data.model.McqQuestion
import com.hemtech.uttarakhand.data.model.PaymentTransaction
import com.hemtech.uttarakhand.data.model.StudentProfile
import com.hemtech.uttarakhand.data.model.Subject
import com.hemtech.uttarakhand.data.model.TestSeries
import kotlinx.coroutines.tasks.await
import java.util.concurrent.TimeUnit

class HemTechRepository {
    private fun isFirebaseReady(): Boolean = try {
        FirebaseApp.getInstance()
        true
    } catch (_: IllegalStateException) {
        false
    }
    private val auth: FirebaseAuth? get() = if (isFirebaseReady()) FirebaseAuth.getInstance() else null
    private val db: FirebaseFirestore? get() = if (isFirebaseReady()) FirebaseFirestore.getInstance() else null

    fun sendMobileOtp(
        phoneNumber: String,
        activity: Activity,
        onCodeSent: (verificationId: String) -> Unit,
        onVerified: (PhoneAuthCredential) -> Unit,
        onError: (String) -> Unit
    ) {
        val firebaseAuth = auth
        if (firebaseAuth == null) {
            onError("Add google-services.json to enable live Firebase Phone OTP.")
            return
        }
        val options = PhoneAuthOptions.newBuilder(firebaseAuth)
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
        val firebaseAuth = auth ?: throw IllegalStateException("Firebase not configured")
        val credential = PhoneAuthProvider.getCredential(verificationId, code)
        firebaseAuth.signInWithCredential(credential).await()
        Unit
    }

    suspend fun sendEmailVerificationLink(email: String, password: String): Result<Unit> = runCatching {
        val firebaseAuth = auth ?: throw IllegalStateException("Firebase not configured")
        val result = firebaseAuth.createUserWithEmailAndPassword(email, password).await()
        result.user?.sendEmailVerification()?.await()
        Unit
    }

    suspend fun checkEmailVerified(): Boolean {
        val user = auth?.currentUser ?: return false
        user.reload().await()
        return user.isEmailVerified
    }

    suspend fun saveStudentProfile(profile: StudentProfile): Result<StudentProfile> = runCatching {
        val firebaseAuth = auth ?: throw IllegalStateException("Firebase not configured")
        val firestore = db ?: throw IllegalStateException("Firestore not configured")
        val uid = firebaseAuth.currentUser?.uid ?: throw IllegalStateException("Not authenticated")
        val studentId = if (profile.studentId.isBlank()) {
            "HT-UK-2026-${(1000..9999).random()}"
        } else {
            profile.studentId
        }
        val finalized = profile.copy(uid = uid, studentId = studentId, role = "student")
        firestore.collection("students").document(uid).set(finalized).await()
        finalized
    }

    suspend fun fetchSubjects(): List<Subject> {
        val firestore = db ?: return fallbackSubjects()
        val snap = firestore.collection("subjects").get().await()
        val list = snap.toObjects(Subject::class.java)
        return list.ifEmpty { fallbackSubjects() }
    }

    suspend fun fetchCourses(): List<Course> {
        val firestore = db ?: return fallbackCourses()
        val snap = firestore.collection("courses").get().await()
        val list = snap.toObjects(Course::class.java)
        return list.ifEmpty { fallbackCourses() }
    }

    suspend fun fetchLiveClasses(): List<LiveClass> {
        val firestore = db ?: return fallbackLiveClasses()
        val snap = firestore.collection("live_classes").get().await()
        val list = snap.toObjects(LiveClass::class.java)
        return list.ifEmpty { fallbackLiveClasses() }
    }

    suspend fun fetchTests(): List<TestSeries> {
        val firestore = db ?: return fallbackTests()
        val snap = firestore.collection("tests").get().await()
        val list = snap.toObjects(TestSeries::class.java)
        return list.ifEmpty { fallbackTests() }
    }

    suspend fun fetchPayments(studentId: String): List<PaymentTransaction> {
        val firestore = db ?: return emptyList()
        val snap = firestore.collection("payments")
            .whereEqualTo("studentId", studentId)
            .get()
            .await()
        return snap.toObjects(PaymentTransaction::class.java)
    }

    private fun fallbackSubjects(): List<Subject> = listOf(
        Subject("sub-hindi", "हिन्दी व्याकरण", "Hindi Grammar", "UKSSSC एवं UKPSC हिन्दी व्याकरण", "Complete Hindi Grammar", 72, listOf(Chapter("ch-1", "वर्णमाला एवं संधि", "Varnamala & Sandhi", 6, 3, 80, true))),
        Subject("sub-english", "अंग्रेजी व्याकरण", "English Grammar", "Tenses, Voice & Comprehension", "Grammar & Comprehension", 58),
        Subject("sub-math", "गणित", "Mathematics", "संख्या पद्धति एवं प्रतिशत", "Quantitative Aptitude", 64),
        Subject("sub-science", "विज्ञान", "Science", "जीव व रसायन विज्ञान", "General Science", 48),
        Subject("sub-reasoning", "तर्कशक्ति", "Reasoning", "मानसिक योग्यता", "Logical Reasoning", 80),
        Subject("sub-history", "इतिहास", "History", "उत्तराखंड एवं भारत का इतिहास", "Indian & Uttarakhand History", 54),
        Subject("sub-polity", "राजनीति विज्ञान", "Political Science", "भारतीय संविधान", "Indian Constitution", 69),
        Subject("sub-civics", "नागरिक शास्त्र", "Civics", "पंचायती राज व्यवस्था", "Panchayati Raj & Governance", 51),
        Subject("sub-physics", "भौतिक विज्ञान", "Physics", "गति, प्रकाश एवं विद्युत", "Physics Fundamentals", 42),
        Subject("sub-geography", "भूगोल", "Geography", "उत्तराखंड नदियाँ एवं दर्रे", "Uttarakhand & World Geography", 76),
        Subject("sub-gk", "सामान्य ज्ञान (GK)", "General Knowledge (GK)", "उत्तराखंड के 13 जिले", "Uttarakhand Special GK", 83)
    )

    private fun fallbackCourses(): List<Course> = listOf(
        Course("crs-ukpcs", "उत्तराखंड पीसीएस", "Uttarakhand PCS", "UKPSC Upper PCS Batch", "Prelims & Mains", "Graduate", "12 Months", 8999, 5499),
        Course("crs-lpcs", "लोअर पीसीएस", "Lower PCS", "UKPSC Lower Subordinate", "Naib Tehsildar Prep", "Graduate", "9 Months", 6499, 3999),
        Course("crs-uksssc", "यूकेएसएसएससी", "UKSSSC", "100-Mark Pattern Batch", "Group C / VDO", "12th / Graduate", "6 Months", 3999, 2499),
        Course("crs-patwari", "पटवारी", "Patwari", "Revenue Sub-Inspector", "Patwari & Lekhpal", "Graduate", "6 Months", 3499, 1999),
        Course("crs-police", "उत्तराखंड पुलिस", "Uttarakhand Police", "Constable & SI", "Written + Physical", "12th / Graduate", "5 Months", 2999, 1699),
        Course("crs-hg", "होम गार्ड", "Home Guard", "Home Guard Foundation", "Written Prep", "10th / 12th", "4 Months", 1999, 1199),
        Course("crs-lekhpal", "लेखपाल", "Lekhpal", "Lekhpal Batch", "Revenue & Hindi", "Graduate", "6 Months", 3299, 1899),
        Course("crs-sichpal", "सींचपाल", "Sichpal", "Irrigation Dept Batch", "Canal & GK", "12th", "4 Months", 2199, 1299),
        Course("crs-c4", "चतुर्थ श्रेणी", "Fourth Class", "State Class IV Prep", "Basic Hindi & GK", "10th", "3 Months", 1499, 899),
        Course("crs-grpc", "समूह-ग", "Group C", "Master Group C Batch", "All Group C Posts", "12th", "6 Months", 3499, 2199),
        Course("crs-grpd", "समूह-घ", "Group D", "High Court Group D", "Mock & Classes", "10th", "4 Months", 1999, 1199),
        Course("crs-deled", "डी.एल.एड.", "D.El.Ed", "200-Mark Entrance Prep", "All 4 Sections", "Graduate", "5 Months", 2999, 1799)
    )

    private fun fallbackLiveClasses(): List<LiveClass> = listOf(
        LiveClass("lc-1", "उत्तराखंड के ऐतिहासिक राजवंश — लाइव कक्षा", "Uttarakhand Dynasties Live", "इतिहास", "डॉ. राजेश जोशी", "06:00 PM", "live"),
        LiveClass("lc-2", "सामान्य विज्ञान एवं भौतिकी MCQs", "Physics & Science MCQs", "भौतिक विज्ञान", "प्रिया बिष्ट", "08:00 PM", "upcoming")
    )

    private fun fallbackTests(): List<TestSeries> = listOf(
        TestSeries(
            "tst-1",
            "uttarakhand_gk",
            "दैनिक उत्तराखंड GK टेस्ट",
            "Daily Uttarakhand GK Test",
            600,
            listOf(
                McqQuestion("q-1", "उत्तराखंड में फूलों की घाटी किस जिले में है?", "Where is Valley of Flowers?", listOf("उत्तरकाशी", "चमोली", "पिथौरागढ़", "रुद्रप्रयाग"), 1, "चमोली जिले में स्थित है।")
            )
        )
    )
}
