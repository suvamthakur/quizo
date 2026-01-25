```
# Authentication API List with Request Body Examples

## Base URL

```

http://localhost:5000/api

````

## Authentication APIs

### 1. Register User

- **URL**: `/auth/register`
- **Method**: `POST`
- **Description**: Register a new user
- **Request Body**:

```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
````

- **Response**:

```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id",
      "username": "testuser",
      "email": "test@example.com",
      "role": "user",
      "profilePicture": "default-avatar.png",
      "createdAt": "2023-01-01T00:00:00.000Z"
    },
    "token": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

- **Error Responses**:
  - `400 Bad Request`: Username or email already exists
  - `400 Bad Request`: Validation error (e.g., password too short)

### 2. Login User

- **URL**: `/auth/login`
- **Method**: `POST`
- **Description**: Login with existing user credentials
- **Request Body**:

```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

- **Response**:

```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id",
      "username": "testuser",
      "email": "test@example.com",
      "role": "user",
      "profilePicture": "default-avatar.png",
      "createdAt": "2023-01-01T00:00:00.000Z"
    },
    "token": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

- **Error Responses**:
  - `401 Unauthorized`: Invalid credentials

### 3. Get Current User

- **URL**: `/auth/me`
- **Method**: `GET`
- **Description**: Get current user profile
- **Headers**:

```
Authorization: Bearer jwt_token
```

- **Response**:

```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "username": "testuser",
    "email": "test@example.com",
    "role": "user",
    "profilePicture": "default-avatar.png",
    "notificationPreferences": {
      "email": {
        "quizReminders": true,
        "quizResults": true,
        "newFeatures": false
      },
      "inApp": {
        "quizReminders": true,
        "quizResults": true,
        "participantJoined": true
      }
    },
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
}
```

- **Error Responses**:
  - `401 Unauthorized`: No token or invalid token
  - `404 Not Found`: User not found

### 4. Logout User

- **URL**: `/auth/logout`
- **Method**: `POST`
- **Description**: Logout user (client-side token removal)
- **Headers**:

```
Authorization: Bearer jwt_token
```

- **Response**:

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

- **Error Responses**:
  - `401 Unauthorized`: No token or invalid token

### 5. Forgot Password

- **URL**: `/auth/forgot-password`
- **Method**: `POST`
- **Description**: Send OTP to user's email for password reset
- **Request Body**:

```json
{
  "email": "test@example.com"
}
```

- **Response**:

```json
{
  "success": true,
  "message": "OTP sent to email"
}
```

- **Error Responses**:
  - `400 Bad Request`: Please provide an email address
  - `404 Not Found`: No user found with that email address
  - `500 Internal Server Error`: Email could not be sent

### 6. Verify OTP

- **URL**: `/auth/verify-otp`
- **Method**: `POST`
- **Description**: Verify OTP for password reset
- **Request Body**:

```json
{
  "email": "test@example.com",
  "otp": "123456"
}
```

- **Response**:

```json
{
  "success": true,
  "message": "OTP verified successfully"
}
```

- **Error Responses**:
  - `400 Bad Request`: Please provide email and OTP
  - `400 Bad Request`: Invalid or expired OTP

### 7. Reset Password

- **URL**: `/auth/reset-password`
- **Method**: `POST`
- **Description**: Reset password after OTP verification
- **Request Body**:

```json
{
  "email": "test@example.com",
  "otp": "123456",
  "password": "newpassword123",
  "confirmPassword": "newpassword123"
}
```

- **Response**:

```json
{
  "success": true,
  "message": "Password reset successful"
}
```

- **Error Responses**:
  - `400 Bad Request`: Please provide email, OTP, password and confirm password
  - `400 Bad Request`: Passwords do not match
  - `400 Bad Request`: Password must be at least 8 characters long
  - `400 Bad Request`: Invalid or expired OTP

## Quiz APIs

### 1. Create Quiz

- **URL**: `/quiz/create`
- **Method**: `POST`
- **Description**: Create a new quiz with specified options
- **Headers**:

```
Authorization: Bearer jwt_token
```

- **Request Body**:

```json
{
  "title": "JavaScript Fundamentals",
  "topicDescription": "Test your knowledge of JavaScript basics",
  "category": "Topic",
  "topicName": "Programming",
  "numberOfQuestions": 10,
  "difficulty": "medium",
  "timePerQuestion": 30,
  "scheduledFor": "2023-12-31T12:00:00Z"
}
```

- **Response**:

```json
{
  "success": true,
  "message": "Quiz created successfully",
  "data": {
    "quizId": "quiz_id_here",
    "title": "JavaScript Fundamentals",
    "scheduledFor": "2023-12-31T12:00:00Z"
  }
}
```

- **Error Responses**:
  - `400 Bad Request`: Missing required fields
  - `401 Unauthorized`: No token or invalid token
  - `429 Too Many Requests`: Rate limit exceeded (max 5 quizzes per hour)

### 2. Get Completed Quizzes

- **URL**: `/quiz/completed`
- **Method**: `GET`
- **Description**: Get all completed quizzes for the current user
- **Headers**:

```
Authorization: Bearer jwt_token
```

- **Response**:

```json
{
  "success": true,
  "data": [
    {
      "quizId": "quiz_id_here",
      "topicName": "Programming",
      "numberOfQuestions": 10,
      "difficulty": "medium",
      "totalTimeLimit": 300,
      "scheduledFor": "2023-12-31T12:00:00Z",
      "totalScore": 85,
      "correctAnswers": 8,
      "incorrectAnswers": 2,
      "completedAt": "2023-12-31T12:30:00Z"
    }
  ]
}
```

- **Error Responses**:
  - `401 Unauthorized`: No token or invalid token

### 3. Get Scheduled Quizzes

- **URL**: `/quiz/scheduled`
- **Method**: `GET`
- **Description**: Get all scheduled quizzes for the current user
- **Headers**:

```
Authorization: Bearer jwt_token
```

- **Response**:

```json
{
  "success": true,
  "data": [
    {
      "quizId": "quiz_id_here",
      "topicName": "Programming",
      "numberOfQuestions": 10,
      "difficulty": "medium",
      "totalTimeLimit": 300,
      "scheduledFor": "2023-12-31T12:00:00Z"
    }
  ]
}
```

- **Error Responses**:
  - `401 Unauthorized`: No token or invalid token

## Setting Up in Postman

### Collection Setup

1. Create a new collection named "Live Quiz App"
2. Set up environment variables:
   - `baseUrl`: http://localhost:5000/api
   - `token`: (will be automatically set after login)

### Automatic Token Handling

For authenticated requests, add this to the "Tests" tab to automatically save the token:

```javascript
if (pm.response.code === 200 || pm.response.code === 201) {
  const jsonData = pm.response.json();
  if (jsonData.data && jsonData.data.token) {
    pm.environment.set("token", jsonData.data.token);
  }
}
```

### Request Setup

#### 1. Register User

- Method: POST
- URL: {{baseUrl}}/auth/register
- Body (raw JSON):

```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

#### 2. Login User

- Method: POST
- URL: {{baseUrl}}/auth/login
- Body (raw JSON):

```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

#### 3. Get Current User

- Method: GET
- URL: {{baseUrl}}/auth/me
- Authorization:
  - Type: Bearer Token
  - Token: {{token}}

#### 4. Logout User

- Method: POST
- URL: {{baseUrl}}/auth/logout
- Authorization:
  - Type: Bearer Token
  - Token: {{token}}

#### 5. Create Quiz

- Method: POST
- URL: {{baseUrl}}/quiz/create
- Authorization:
  - Type: Bearer Token
  - Token: {{token}}
- Body (raw JSON):

```json
{
  "title": "JavaScript Fundamentals",
  "topicDescription": "Test your knowledge of JavaScript basics",
  "category": "Topic",
  "topicName": "Programming",
  "numberOfQuestions": 10,
  "difficulty": "medium",
  "timePerQuestion": 30,
  "scheduledFor": "2023-12-31T12:00:00Z"
}
```

#### 6. Get Completed Quizzes

- Method: GET
- URL: {{baseUrl}}/quiz/completed
- Authorization:
  - Type: Bearer Token
  - Token: {{token}}

#### 7. Get Scheduled Quizzes

- Method: GET
- URL: {{baseUrl}}/quiz/scheduled
- Authorization:
  - Type: Bearer Token
  - Token: {{token}}

#### 8. Get User Quiz Questions with Answers

- Method: GET
- URL: {{baseUrl}}/quiz/user-questions/:userId
- Authorization:
  - Type: Bearer Token
  - Token: {{token}}
- Description: Retrieves all quizzes with questions and answers played by a specific user
- Response:

```json
{
  "success": true,
  "data": [
    {
      "quizId": "60d21b4667d0d8992e610c85",
      "title": "JavaScript Fundamentals",
      "topicName": "Programming",
      "difficulty": "medium",
      "totalScore": 80,
      "correctAnswers": 8,
      "incorrectAnswers": 2,
      "completedAt": "2023-12-31T12:30:00Z",
      "questions": [
        {
          "questionText": "What is JavaScript?",
          "options": [
            {
              "optionId": "60d21b4667d0d8992e610c86",
              "optionText": "A programming language",
              "isCorrect": true,
              "wasSelected": true
            },
            {
              "optionId": "60d21b4667d0d8992e610c87",
              "optionText": "A markup language",
              "isCorrect": false,
              "wasSelected": false
            }
          ],
          "explanation": "JavaScript is a programming language used for web development",
          "points": 1,
          "userAnswerCorrect": true,
          "pointsEarned": 1
        }
      ]
    }
  ]
}
```

#### 9. Forgot Password

- Method: POST
- URL: {{baseUrl}}/auth/forgot-password
- Body (raw JSON):

```json
{
  "email": "test@example.com"
}
```

#### 10. Verify OTP

- Method: POST
- URL: {{baseUrl}}/auth/verify-otp
- Body (raw JSON):

```json
{
  "email": "test@example.com",
  "otp": "123456"
}
```

#### 11. Reset Password

- Method: POST
- URL: {{baseUrl}}/auth/reset-password
- Body (raw JSON):

```json
{
  "email": "test@example.com",
  "otp": "123456",
  "password": "newpassword123",
  "confirmPassword": "newpassword123"
}
```
