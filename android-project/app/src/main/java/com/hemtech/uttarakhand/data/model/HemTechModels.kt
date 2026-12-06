package com.hemtech.uttarakhand.data.model

data class Chapter(
    val id: String = "",
    val titleHi: String = "",
    val titleEn: String = "",
    val videoCount: Int = 0,
    val pdfNotesCount: Int = 0,
    val mcqCount: Int = 0,
    val completed: Boolean = false
)

data class Subject(
    val id: String = "",
    val nameHi: String = "",
    val nameEn: String = "",
    val introHi: String = "",
    val introEn: String = "",
    val progressPercent: Int = 0,
    val chapters: List<Chapter> = emptyList()
)

data class Course(
    val id: String = "",
    val nameHi: String = "",
    val nameEn: String = "",
    val overviewHi: String = "",
    val overviewEn: String = "",
    val eligibilityHi: String = "",
    val duration: String = "",
    val fee: Int = 0,
    val discountFee: Int = 0,
    val subjectIds: List<String> = emptyList()
)

data class LiveClass(
    val id: String = "",
    val titleHi: String = "",
    val titleEn: String = "",
    val subjectNameHi: String = "",
    val teacherName: String = "",
    val scheduleTime: String = "",
    val status: String = "upcoming",
    val meetingUrl: String = ""
)

data class McqQuestion(
    val id: String = "",
    val questionHi: String = "",
    val questionEn: String = "",
    val optionsHi: List<String> = emptyList(),
    val correctIndex: Int = 0,
    val explanationHi: String = ""
)

data class TestSeries(
    val id: String = "",
    val category: String = "daily",
    val titleHi: String = "",
    val titleEn: String = "",
    val durationSeconds: Int = 600,
    val questions: List<McqQuestion> = emptyList()
)

data class StudentProfile(
    val studentId: String = "",
    val uid: String = "",
    val fullName: String = "",
    val mobile: String = "",
    val email: String = "",
    val mobileVerified: Boolean = false,
    val emailVerified: Boolean = false,
    val targetExam: String = "Uttarakhand PCS",
    val enrolledCourseIds: List<String> = emptyList(),
    val attendancePercent: Int = 0,
    val role: String = "student"
)

data class PaymentTransaction(
    val transactionId: String = "",
    val studentId: String = "",
    val courseId: String = "",
    val courseName: String = "",
    val totalFee: Int = 0,
    val paidAmount: Int = 0,
    val pendingAmount: Int = 0,
    val method: String = "UPI",
    val status: String = "pending",
    val paymentDate: String = ""
)
