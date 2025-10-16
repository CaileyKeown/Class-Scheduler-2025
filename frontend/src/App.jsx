import { useState, useEffect } from 'react'

const SERVER_URL = import.meta.env.VITE_SERVER_URL ?? 'http://localhost:3000'

function App() {

  // OPTIONS: 'index', 'create', 'update', 'login', 'view'
  // Case sensitive
  const [currentPage, setCurrentPage] = useState('index')

  // Index page / course list
  const [courses, setCourses] = useState([])

  // Create course form
  const [courseId, setCourseId] = useState('')
  const [courseName, setCourseName] = useState('')
  const [courseDescription, setCourseDescription] = useState('')
  const [courseSubject, setCourseSubject] = useState('')
  const [courseCredits, setCourseCredits] = useState(0)

  // User credentials
  const [userCredentials, setUserCredentials] = useState({})
  const [selectedUser, setSelectedUser] = useState('student') // either 'student' or 'professor'

  const refreshCourses = () => {
    console.log("User credentials: ", userCredentials)
    // Fetch returns a PROMISE that it's going to make the web request
    fetch(`${SERVER_URL}/courses`, {
      headers: {
        'Authorization': `${userCredentials.token}`
      }
    })
      // THEN we need yet ANOTHER request to the WEB BROWSER to process the data from the web request
      .then((response) => {
        return response.json()
      })
      // THEN we can finally print the data to the console or do whatever we need to with it
      .then((coursesJson) => {
        console.log("Data received from GET courses endpoint: ", coursesJson)
        setCourses(coursesJson)
      })
  }

  // Get data as soon as the web page load
  useEffect(() => {
    if (!!userCredentials) {
      setCurrentPage('index')
    }
    refreshCourses()
  }, [userCredentials])

  useEffect(() => {
    const userCredentialsFromLocalStorage = JSON.parse(localStorage.getItem('userCredentials'))
    if (!!userCredentialsFromLocalStorage) {
      setUserCredentials(userCredentialsFromLocalStorage)
    }
  }, [])

  const onSubmitLogin = (event) => {
    event.preventDefault()

    console.log("Attempting to login as: ", selectedUser)

    fetch(`${SERVER_URL}/login`, {
      method: 'POST',
      body: JSON.stringify({ selectedUser }),
      headers: {
        'Authorization': `${userCredentials.token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
    })
      // THEN we need yet ANOTHER request to the WEB BROWSER to process the data from the web request
      .then((response) => {
        return response.json()
      })
      // THEN we can finally print the data to the console or do whatever we need to with it
      .then((responseJson) => {
        console.log("Data received from LOGIN endpoint: ", responseJson)
        setUserCredentials(responseJson.credentials)
        setCurrentPage('index')
        localStorage.setItem('userCredentials', JSON.stringify(responseJson.credentials))
      })
  }

  const onClickLogoutButton = () => {
    setUserCredentials({})
    localStorage.removeItem('userCredentials')
  }

  const onSubmitCreateCourse = (e) => {
    e.preventDefault()

    console.log("Course Name: ", courseName)
    console.log("Course Description: ", courseDescription)
    console.log("Course Subject: ", courseSubject)
    console.log("Course Credits: ", courseCredits)

    const newCourse = {
      name: courseName,
      description: courseDescription,
      subject: courseSubject,
      credits: parseInt(courseCredits)
    }

    console.log("New Course: ", newCourse);

    // Fetch returns a PROMISE that it's going to make the web request
    // In this case, we are POST-ing data to the server instead of the default of GET-ting data from it
    fetch(`${SERVER_URL}/courses`, {
      method: 'POST',
      body: JSON.stringify(newCourse),
      headers: {
        'Authorization': `${userCredentials.token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
    })
      // THEN we need yet ANOTHER request to the WEB BROWSER to process the data from the web request
      .then((response) => {
        return response.json()
      })
      // THEN we can finally print the data to the console or do whatever we need to with it
      .then((responseJson) => {
        console.log("Data received from POST courses endpoint: ", responseJson)
        setCurrentPage('index')
        refreshCourses()
      })
  }

  const onSubmitUpdateCourse = (e) => {
    e.preventDefault()

    console.log('Updating course with ID: ', courseId)
    const updatedCourse = {
      id: courseId,
      name: courseName,
      description: courseDescription,
      subject: courseSubject,
      credits: courseCredits
    }
    console.log("Updated Course: ", updatedCourse)

    // Fetch returns a PROMISE that it's going to make the web request
    // In this case, we are PUT-ting data to the server instead of the default of GET-ting data from it
    fetch(`${SERVER_URL}/courses/${courseId}`, {
      method: 'PUT',
      body: JSON.stringify(updatedCourse),
      headers: {
        'Authorization': `${userCredentials.token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
    })
      // THEN we need yet ANOTHER request to the WEB BROWSER to process the data from the web request
      .then((response) => {
        return response.json()
      })
      // THEN we can finally print the data to the console or do whatever we need to with it
      .then((responseJson) => {
        console.log("Data received from PUT courses endpoint: ", responseJson)
        setCurrentPage('index')
        refreshCourses()
      })
  }

  const onClickCreateCourseButton = () => {
    setCourseId('')
    setCourseName('')
    setCourseDescription('')
    setCourseSubject('')
    setCourseCredits('')
    setCurrentPage('create')
  }

  // This function does not need the e.preventDefault because it is not a form
  // submission. It's just a normal button.
  const onClickEditCourseButton = (course) => {
    console.log('Requesting to edit a course! ', course)
    setCourseId(course.id)
    setCourseName(course.name)
    setCourseDescription(course.description)
    setCourseSubject(course.subject)
    setCourseCredits(course.credits)
    setCurrentPage('update')
  }

  const onClickViewCourseButton = (course) => {
    console.log('Requesting to view a course! ', course)
    setCourseId(course.id)
    setCourseName(course.name)
    setCourseDescription(course.description)
    setCourseSubject(course.subject)
    setCourseCredits(course.credits)
    setCurrentPage('view')
  }

  const onClickDeleteCourseButton = (courseToDelete) => {
    const shouldDeleteCourse = window.confirm('Are you sure you want to delete this course?')
    console.log("Should delete course? ", courseToDelete)
    console.log("Answer: ", shouldDeleteCourse)

    // Skip deleting if we said cancel
    if (!shouldDeleteCourse) {
      return
    }

    // Fetch returns a PROMISE that it's going to make the web request
    // In this case, we are DELETE-ing data to the server instead of the default of GET-ting data from it
    fetch(`${SERVER_URL}/courses/${courseToDelete.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `${userCredentials.token}`,
      }
    })
      // THEN we need yet ANOTHER request to the WEB BROWSER to process the data from the web request
      .then((response) => {
        return response.json()
      })
      // THEN we can finally print the data to the console or do whatever we need to with it
      .then((responseJson) => {
        console.log("Data received from DELETE courses endpoint: ", responseJson)
        refreshCourses()
      })
  }

  const onClickEnrollCourseButton = (course) => {
    // Fetch returns a PROMISE that it's going to make the web request
    fetch(`${SERVER_URL}/courses/${course.id}/enroll`, {
      method: 'POST',
      headers: {
        'Authorization': `${userCredentials.token}`,
      }
    })
      // THEN we need yet ANOTHER request to the WEB BROWSER to process the data from the web request
      .then((response) => {
        return response.json()
      })
      // THEN we can finally print the data to the console or do whatever we need to with it
      .then((responseJson) => {
        console.log("Data received from ENROLL courses endpoint: ", responseJson)
        refreshCourses()
      })
  }

  const onClickUnenrollCourseButton = (course) => {
    // Fetch returns a PROMISE that it's going to make the web request
    fetch(`${SERVER_URL}/courses/${course.id}/unenroll`, {
      method: 'POST',
      headers: {
        'Authorization': `${userCredentials.token}`,
      }
    })
      // THEN we need yet ANOTHER request to the WEB BROWSER to process the data from the web request
      .then((response) => {
        return response.json()
      })
      // THEN we can finally print the data to the console or do whatever we need to with it
      .then((responseJson) => {
        console.log("Data received from UNENROLL courses endpoint: ", responseJson)
        refreshCourses()
      })
  }

  // Navigation style logic - set active page button
  let homeNavigationButtonClass = 'btn'
  let createNavigationButtonClass = 'btn'

  if (currentPage === 'index') {
    homeNavigationButtonClass += ' btn-primary'
  }

  if (currentPage === 'create') {
    createNavigationButtonClass += ' btn-primary'
  }

  // Ensure the user is logged in
  if (!userCredentials.token && currentPage !== 'login') {
    setCurrentPage('login')
  }

  const userRole = userCredentials?.user?.role || 'Not Logged In'
  const isProfessor = userCredentials && userCredentials.user && userCredentials.user.role == 'professor'

  return (
    <>
      <nav className="navbar">
        <div>
          <button className={homeNavigationButtonClass} onClick={() => setCurrentPage('index')}>Home</button>
          {isProfessor && <button className={createNavigationButtonClass} onClick={onClickCreateCourseButton}>Create Course</button>}
          <div style={{ position: 'absolute', right: '1em', top: '0em' }}>
            Logged In As: {userRole}
            <br />
            {userCredentials?.user?.role && <button className="btn btn-secondary" onClick={onClickLogoutButton}>Logout</button>}
          </div>
        </div>
      </nav>

      {currentPage === 'login' && (
        <>
          <h1>Cailey Course Scheduler</h1>
          <form onSubmit={onSubmitLogin}>
            <div className="mb-3">
              <label htmlFor="userToLoginAs" className="form-label">Select User</label>
              <select onChange={(e) => setSelectedUser(e.target.value)} className="form-select form-select-lg mb-3" value={selectedUser}>
                <option value="student">Cailey (Student)</option>
                <option value="professor">Professor Keown (Teacher)</option>
              </select>
            </div>
            <div className="mb-3">
              <button className="btn btn-primary" type="submit">Login</button>
            </div>
          </form>
        </>
      )}

      {currentPage === 'index' && (
        <>
          {courses.length === 0 && (
            'No courses. Please add a course using the button on the page.'
          )}

          <h1 className='mb-3'>Course List</h1>
          {courses.map((course) => {
            return <div className='card mb-3'>
              <div className="card-body">
                <h5 className="card-title">{course.name}</h5>
                <h6 className="card-subtitle mb-2 text-body-secondary">
                  Subject: {course.subject} / Credits: {course.credits}
                </h6>
                <p className="card-text">{course.description.length < 100 ? course.description : course.description.slice(0, 100).trim() + '...'}</p>
                <button type="button" className="btn btn-tertiary" onClick={() => onClickViewCourseButton(course)}>View</button>
                {isProfessor && <button type="button" className="btn btn-primary" onClick={() => onClickEditCourseButton(course)}>Edit</button>}
                {isProfessor && <button type="button" className="btn btn-secondary mx-2" onClick={() => onClickDeleteCourseButton(course)}>Delete</button>}
                {!isProfessor && !course.isUserEnrolled && <button type="button" className="btn btn-primary" onClick={() => onClickEnrollCourseButton(course)}>Enroll</button>}
                {!isProfessor && course.isUserEnrolled && <button type="button" className="btn btn-secondary mx-2" onClick={() => onClickUnenrollCourseButton(course)}>Unenroll</button>}
              </div>
            </div>
          })}
        </>
      )}

      {currentPage === 'create' && (
        <>
          <form onSubmit={onSubmitCreateCourse}>
            <h1>Create New Course</h1>

            <div className="mb-3">
              <label htmlFor="courseName" className="form-label">Course Name</label>
              <input id="courseName" className="form-control" type="text" value={courseName} onChange={(e) => setCourseName(e.target.value)} placeholder="Bunnies 101"></input>
            </div>

            <div className="mb-3">
              <label htmlFor="courseDescription" className="form-label">Course Description</label>
              <textarea id="courseDescription" className="form-control" rows="10" value={courseDescription} onChange={(e) => setCourseDescription(e.target.value)} placeholder="Intro to bunnies."></textarea>
            </div>

            <div className="mb-3">
              <label htmlFor="courseSubject" className="form-label">Course Subject</label>
              <input id="courseSubject" className="form-control" type="text" value={courseSubject} onChange={(e) => setCourseSubject(e.target.value)} placeholder="Biology"></input>
            </div>

            <div className="mb-3">
              <label htmlFor="courseCredits" className="form-label">Course Credits</label>
              <input id="courseCredits" className="form-control" type="number" value={courseCredits} onChange={(e) => setCourseCredits(e.target.value)} placeholder="3"></input>
            </div>

            <div className="mb-3">
              <button className="btn btn-primary" type="submit">Create New Course</button>
            </div>
          </form>
        </>
      )}

      {currentPage === 'view' && (
        <>
          <form>
            <fieldset disabled="disabled">
              <h1>View Course</h1>

              <div className="mb-3">
                <label htmlFor="courseName" className="form-label">Course Name</label>
                <input id="courseName" className="form-control" type="text" value={courseName} onChange={(e) => setCourseName(e.target.value)} placeholder="Bunnies 101"></input>
              </div>

              <div className="mb-3">
                <label htmlFor="courseDescription" className="form-label">Course Description</label>
                <textarea id="courseDescription" className="form-control" rows="10" value={courseDescription} onChange={(e) => setCourseDescription(e.target.value)} placeholder="Intro to bunnies."></textarea>
              </div>

              <div className="mb-3">
                <label htmlFor="courseSubject" className="form-label">Course Subject</label>
                <input id="courseSubject" className="form-control" type="text" value={courseSubject} onChange={(e) => setCourseSubject(e.target.value)} placeholder="Biology"></input>
              </div>

              <div className="mb-3">
                <label htmlFor="courseCredits" className="form-label">Course Credits</label>
                <input id="courseCredits" className="form-control" type="number" value={courseCredits} onChange={(e) => setCourseCredits(e.target.value)} placeholder="3"></input>
              </div>
            </fieldset>
          </form>
        </>
      )}

      {currentPage === 'update' && (
        <>
          <form onSubmit={onSubmitUpdateCourse}>
            <h1>Update Existing Course</h1>

            <input type="hidden" value={courseId}></input>

            <div className="mb-3">
              <label htmlFor="courseName" className="form-label">Course Name</label>
              <input id="courseName" className="form-control" type="text" value={courseName} onChange={(e) => setCourseName(e.target.value)} placeholder="Bunnies 101"></input>
            </div>

            <div className="mb-3">
              <label htmlFor="courseDescription" className="form-label">Course Description</label>
              <textarea id="courseDescription" className="form-control" rows="10" value={courseDescription} onChange={(e) => setCourseDescription(e.target.value)} placeholder="Intro to bunnies."></textarea>
            </div>

            <div className="mb-3">
              <label htmlFor="courseSubject" className="form-label">Course Subject</label>
              <input id="courseSubject" className="form-control" type="text" value={courseSubject} onChange={(e) => setCourseSubject(e.target.value)} placeholder="Biology"></input>
            </div>

            <div className="mb-3">
              <label htmlFor="courseCredits" className="form-label">Course Credits</label>
              <input id="courseCredits" className="form-control" type="number" value={courseCredits} onChange={(e) => setCourseCredits(e.target.value)} placeholder="3"></input>
            </div>

            <div className="mb-3">
              <button className="btn btn-primary" type="submit">Update Course</button>
            </div>
          </form>
        </>
      )}
    </>
  )
}

export default App
