const express = require('express')
const cors = require('cors')
const app = express() // Provides back a server object
const jwt = require('jsonwebtoken')
// Practically impossible to guess.
const JWT_SECRET_KEY = 'ak84kjKJ94-3$#&-2=dakjk{P4382n_9349___84384==KxbOZLKLKDJSOIwl'

// Allows express to handle JSON requests
app.use(express.json())

// Allow web requests from endpoints that are not this server
app.use(cors())

// Crypto for UUID / GUID creation
const crypto = require('crypto')


// Database initialization
const Database = require('better-sqlite3');

const db = new Database('courses.db');
db.pragma('journal_mode = WAL'); // This is a performance setting recommended by the documentation

// Create courses table if not exists
db.prepare(`
    CREATE TABLE IF NOT EXISTS courses (
        id TEXT PRIMARY KEY,
        name TEXT,
        description TEXT,
        subject TEXT,
        credits INTEGER
    )
`).run();

// Users table
db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        role TEXT
    )
`).run()

// User courses
db.prepare(`
    CREATE TABLE IF NOT EXISTS user_courses (
        user_id TEXT,
        course_id TEXT
    )
`).run()

// Initialize list of courses
const courseCount = db.prepare('SELECT COUNT(*) AS count FROM courses').get().count
if (courseCount === 0) {
    db.prepare(`
    INSERT INTO
        courses (id, name, description, subject, credits)
    VALUES
        ('mock-1','Algebra 101','Algebra concepts. Exploring topics such as polynomial equations, binomial theorem, and more.','Math',3),
        ('mock-2','Physics Fundamentals','Fundamentals of physics building on basic Calculus concepts.','Science',3),
        ('mock-3','Psychology 101','Introduction to Psychology and different models and history of the study of the human psyche.','Biology',3)
  `).run()
}

// Initialize list of users
const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count
if (userCount === 0) {
    db.prepare(`
    INSERT INTO
        users (id, role)
    VALUES
        ('student', 'student'),
        ('professor', 'professor')
  `).run()
}

// Log list of records currently in the database to verify
console.log("EXISTING COURSES: ", db.prepare('SELECT * FROM courses').all())
console.log("EXISTING USERS: ", db.prepare('SELECT * FROM users').all())
console.log("EXISTING USER COURSES: ", db.prepare('SELECT * FROM user_courses').all())

const getUserFromRequest = (request) => {
    console.log("All headers: ", request.headers)
    console.log("Authorization header: ", request.headers['authorization'])
    if (!request.headers['authorization']) {
        console.log("No authorization headers found.")
        return null
    }
    const authorization = jwt.verify(request.headers['authorization'], JWT_SECRET_KEY);
    console.log("Authorization / Credentials: ", authorization)

    const userRecord = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(authorization.id)
    if (!userRecord) {
        console.log("User record not found.")
    }
    return userRecord
}

// HTTP REQUEST TYPES:
//
// GET - when you visit a web page
// POST - when you submit a form (or data)
// PUT - when you want to update existing data
// DELETE - when you want to delete a record
//
// These map to CRUD (Create/Read/Update/Delete)
// In SQL, these are Select, Insert, Update, Delete

// HTTP "get"
// PATH: /courses
// ex: GET localhost:3000/courses
app.get('/courses', (request, response) => {
    const user = getUserFromRequest(request)
    if (!user) {
        console.log("Attempted to access endpoint with invalid credentials.")
        response.status(401).send([])
        return
    }

    console.log("Getting all courses: ")

    const courses = db.prepare(`SELECT *, (SELECT true FROM user_courses WHERE user_id = ? AND course_id = courses.id) as isUserEnrolled FROM courses`).all(user.id)
    console.log("COURSES: ", courses)

    response.send(courses)
})

// HTTP "get"
// PATH: /courses/:id
// ex: GET localhost:3000/courses/448a629b-98f6-4c21-9ffd-6c518e2d7998
app.get('/courses/:id', (request, response) => {
    const user = getUserFromRequest(request)
    if (!user) {
        console.log("Attempted to access endpoint with invalid credentials.")
        response.status(401).send([])
        return
    }

    console.log("Get course with ID: ", request.params.id)

    const course = db.prepare('SELECT *, (SELECT true FROM user_courses WHERE user_id = ? AND course_id = courses.id) as isUserEnrolled FROM courses FROM courses WHERE id = ?').get(user.id, request.params.id)
    console.log("Course retrieved: ", course)

    response.send(course)
})

// HTTP "post"
// PATH: /courses
// ex: POST localhost:3000/courses
app.post('/courses', (request, response) => {
    const user = getUserFromRequest(request)
    if (!user || user.role !== 'professor') {
        console.log("Attempted to access endpoint with invalid credentials.")
        response.status(401).send([])
        return
    }

    console.log("Creating a new course (request): ", request.body)
    const newCourse = {
        id: crypto.randomUUID(),
        name: request.body.name,
        description: request.body.description,
        subject: request.body.subject,
        credits: parseInt(request.body.credits)
    }
    console.log("Creating a new course (newCourse object): ", newCourse)

    // Insert into database
    db.prepare(`INSERT INTO courses (id, name, description, subject, credits) VALUES (?, ?, ?, ?, ?)`)
        .run(newCourse.id, newCourse.name, newCourse.description, newCourse.subject, newCourse.credits)

    response.send({
        message: 'Course created successfully!',
        id: newCourse.id
    })
})

// HTTP "put"
// PATH: /courses/:id
// ex: PUT localhost:3000/courses/448a629b-98f6-4c21-9ffd-6c518e2d7998
app.put('/courses/:id', (request, response) => {
    const user = getUserFromRequest(request)
    if (!user || user.role !== 'professor') {
        console.log("Attempted to access endpoint with invalid credentials.")
        response.status(401).send([])
        return
    }

    console.log("Updating course (request): ", request.body)
    const updatedCourse = {
        name: request.body.name,
        description: request.body.description,
        subject: request.body.subject,
        credits: parseInt(request.body.credits)
    }
    console.log("Updating course (updatedCourse object): ", updatedCourse)

    // Update in the database
    db.prepare(`UPDATE courses SET name = ?, description = ?, subject = ?, credits = ? where id = ?`)
        .run(updatedCourse.name, updatedCourse.description, updatedCourse.subject, updatedCourse.credits, request.params.id)

    response.send({
        message: 'Course updated successfully!',
        id: updatedCourse.id
    })
})

// HTTP "delete"
// PATH: /courses/:id
// ex: DELETE localhost:3000/courses/448a629b-98f6-4c21-9ffd-6c518e2d7998
app.delete('/courses/:id', (request, response) => {
    const user = getUserFromRequest(request)
    if (!user || user.role !== 'professor') {
        console.log("Attempted to access endpoint with invalid credentials.")
        response.status(401).send([])
        return
    }

    console.log("Deleting an existing course (request): ", request.params.id)
    db.prepare('DELETE FROM courses where id = ?').run(request.params.id)
    response.send({
        message: 'Course deleted successfully!',
        id: request.params.id
    })
})

// HTTP "post"
// PATH: /courses/:id/enroll
// ex: POST localhost:3000/courses/448a629b-98f6-4c21-9ffd-6c518e2d7998/enroll
app.post('/courses/:id/enroll', (request, response) => {
    const user = getUserFromRequest(request)
    if (!user || user.role !== 'student') {
        console.log("Attempted to access endpoint with invalid credentials.")
        response.status(401).send([])
        return
    }

    const existingCourseEnrollment = db.prepare(`SELECT * FROM user_courses WHERE user_id = ? AND course_id = ?`).get(user.id, request.params.id)
    console.log("Existing course enrollment: ", existingCourseEnrollment)

    if (!existingCourseEnrollment) {
        db.prepare(`INSERT INTO user_courses (user_id, course_id) VALUES (?, ?)`).run(user.id, request.params.id)
    }    

    response.send({
        message: 'Course enrolled in successfully!',
        id: request.params.id
    })
})

// HTTP "post"
// PATH: /courses/:id/unenroll
// ex: POST localhost:3000/courses/448a629b-98f6-4c21-9ffd-6c518e2d7998/unenroll
app.post('/courses/:id/unenroll', (request, response) => {
    const user = getUserFromRequest(request)
    if (!user || user.role !== 'student') {
        console.log("Attempted to access endpoint with invalid credentials.")
        response.status(401).send([])
        return
    }

    const existingCourseEnrollment = db.prepare(`SELECT * FROM user_courses WHERE user_id = ? AND course_id = ?`).get(user.id, request.params.id)
    console.log("Existing course enrollment: ", existingCourseEnrollment)

    if (existingCourseEnrollment) {
        db.prepare(`DELETE FROM user_courses WHERE user_id = ? and course_id = ?`).run(user.id, request.params.id)
    }    

    response.send({
        message: 'Course unenrolled successfully!',
        id: request.params.id
    })
})

// HTTP "post"
// PATH: /login
// ex: POST localhost:3000/login
app.post('/login', (request, response) => {
    console.log("Attempting to login as: ", request.body.selectedUser)

    const userRecord = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(request.body.selectedUser)
    console.log("User record found: ", userRecord)

    response.send({
        message: 'Login successful',
        credentials: {
            user: userRecord,
            token: jwt.sign(userRecord, JWT_SECRET_KEY)
        }
    })
})

// This is the line that actually starts the server and causes it to
// start listening on a port. ex: you can now visit localhost:3000
app.listen(3000, () => {
    console.log(`App listening on port 3000`)
})