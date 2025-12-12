let readyStatus = document.querySelector('#readyStatus')
let notReadyStatus = document.querySelector('#notReadyStatus')
let myForm = document.querySelector('#myForm')
let contentArea = document.querySelector('#contentArea')
let formPopover = document.querySelector('#formPopover')
let createButton = document.querySelector('#createButton')
let formHeading = document.querySelector('#formPopover h2')
let monthSelect = document.querySelector('#monthSelect')
let feelingsSelect = document.querySelector('#feelingsSelect')
let weatherSelect = document.querySelector('#weatherSelect')
let locationSelect = document.querySelector('#locationSelect')
let inspirationalQuote = document.querySelector('#inspirationalQuote')

// Fetch and display a random inspirational quote
const fetchInspirationalQuote = async () => {
  try {
    const response = await fetch('/quote')
    const data = await response.json()
    if (data && data[0]) {
      inspirationalQuote.textContent = `"${data[0].q}" — ${data[0].a}`
    }
  } catch (error) {
    console.error('Error fetching quote:', error)
    // Keep the default message if fetch fails
  }
}

// Load quote when page loads
fetchInspirationalQuote()

// Global variable to store all fetched data
let allEntries = []
let currentMonth = null
let currentFeeling = null
let currentWeather = null
let currentLocation = null

// Get form data and process each type of input
// Prepare the data as JSON with a proper set of types
// e.g. Booleans, Numbers, Dates
const getFormData = () => {
    // FormData gives a baseline representation of the form
    // with all fields represented as strings
    const formData = new FormData(myForm)
    const json = Object.fromEntries(formData)

    // Handle checkboxes, dates, and numbers
    myForm.querySelectorAll('input').forEach(el => {
        const value = json[el.name]
        const isEmpty = !value || value.trim() === ''

        // Represent checkboxes as a Boolean value (true/false)
        if (el.type === 'checkbox') {
            json[el.name] = el.checked
        }
        // Represent number and range inputs as actual numbers
        else if (el.type === 'number' || el.type === 'range') {
            json[el.name] = isEmpty ? null : Number(value)
        }
        // Represent all date inputs in ISO-8601 DateTime format
        else if (el.type === 'date') {
            json[el.name] = isEmpty ? null : new Date(value).toISOString()
        }
    })
    return json
}


// listen for form submissions  
myForm.addEventListener('submit', async event => {
    // prevent the page from reloading when the form is submitted.
    event.preventDefault()
    const data = getFormData()
    await saveItem(data)
    myForm.reset()
    formPopover.hidePopover()
})


// Save item (Create or Update)
const saveItem = async (data) => {
    console.log('Saving:', data)

    // Determine if this is an update or create
    const endpoint = data.id ? `/data/${data.id}` : '/data'
    const method = data.id ? "PUT" : "POST"

    const options = {
        method: method,
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    }

    try {
        const response = await fetch(endpoint, options)

        if (!response.ok) {
            try {
                const errorData = await response.json()
                console.error('Error:', errorData)
                alert(errorData.error || response.statusText)
            }
            catch (err) {
                console.error(response.statusText)
                alert('Failed to save: ' + response.statusText)
            }
            return
        }

        const result = await response.json()
        console.log('Saved:', result)


        // Refresh the data list
        getData()
    }
    catch (err) {
        console.error('Save error:', err)
        alert('An error occurred while saving')
    }
}


// Edit item - populate form with existing data
const editItem = (data) => {
    console.log('Editing:', data)

    // Populate the form with data to be edited
    Object.keys(data).forEach(field => {
        const element = myForm.elements[field]
        if (element) {
            if (element.type === 'checkbox') {
                element.checked = data[field]
            } else if (element.type === 'date') {
                // Extract yyyy-mm-dd from ISO date string (avoids timezone issues)
                element.value = data[field] ? data[field].substring(0, 10) : ''
            } else {
                element.value = data[field]
            }
        }
    })

    // Update the heading to indicate edit mode
    formHeading.textContent = 'Edit Your Entry'

    // Show the popover
    formPopover.showPopover()
}

// Delete item
const deleteItem = async (id) => {
    if (!confirm('Are you sure you want to delete this entry?')) {
        return
    }

    const endpoint = `/data/${id}`
    const options = { method: "DELETE" }

    try {
        const response = await fetch(endpoint, options)

        if (response.ok) {
            const result = await response.json()
            console.log('Deleted:', result)
            // Refresh the data list
            getData()
        }
        else {
            const errorData = await response.json()
            alert(errorData.error || 'Failed to delete item')
        }
    } catch (error) {
        console.error('Delete error:', error)
        alert('An error occurred while deleting')
    }
}


const calendarWidget = (date) => {
    if (!date) return ''
    const month = new Date(date).toLocaleString("en-CA", { month: 'short', timeZone: "UTC" })
    const day = new Date(date).toLocaleString("en-CA", { day: '2-digit', timeZone: "UTC" })
    const year = new Date(date).toLocaleString("en-CA", { year: 'numeric', timeZone: "UTC" })
    return ` <div class="calendar">
                <div class="born"><img src="./assets/birthday.svg" /></div>
                <div class="month">${month}</div>
                <div class="day">${day}</div> 
                <div class="year">${year}</div>
            </div>`

}

// Render a single item
const renderItem = (item) => {
    const div = document.createElement('div')
    div.classList.add('item-card')
    div.setAttribute('data-id', item.id)

    // Format the date nicely
    const formattedDate = item.date ? new Date(item.date).toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        timeZone: 'UTC'
    }) : 'No date'

    // Get the feeling emoji
    const feelingEmojis = {
        'Happy': '😊',
        'Sad': '😢',
        'Angry': '😠',
        'Stressed': '😰',
        'Lazy': '😴',
        'Excited': '🤩',
        'Sleepy': '😪'
    }
    const emoji = feelingEmojis[item.feelings] || '💭'

    // Get weather emoji
    const weatherEmojis = {
        'Sunny': '☀️',
        'Rainy': '🌧️',
        'Cloudy': '☁️',
        'Windy': '💨',
        'Snowy': '❄️',
        'Stormy': '⛈️'
    }
    const weatherEmoji = weatherEmojis[item.weather] || ''

    // Get location emoji
    const locationEmojis = {
        'Home': '🏠',
        'School': '🏫',
        'Work': '💼',
        'Park': '🏞️',
        'Gym': '🏋️',
        'Party': '🎉',
        'Restaurant': '🍽️',
        'Other': '📍'
    }
    const locationEmoji = locationEmojis[item.location] || ''

    // Build badges HTML
    let badgesHTML = `
        <div class="feeling-badge">
            <span class="feeling-text">${item.feelings || 'No feeling recorded'}</span>
        </div>
    `
    
    if (item.weather) {
        badgesHTML += `
            <div class="weather-badge">
                <span class="weather-text">${item.weather}</span>
            </div>
        `
    }
    
    if (item.location) {
        badgesHTML += `
            <div class="location-badge">
                <span class="location-text">${item.location}</span>
            </div>
        `
    }

    const template = /*html*/`  
    <div class="item-heading">
        <div class="entry-header">
            <h3>${formattedDate}</h3>
            <div class="badges-container">
                ${badgesHTML}
            </div>
        </div>
        <div class="item-actions">
            <button class="edit-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
            </button>
            <button class="delete-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
            </button>
        </div>
    </div>

    <section class="entry-content">
        <p>${item.entry || 'No entry written'}</p>
    </section>
    `
    div.innerHTML = DOMPurify.sanitize(template);

    // Add event listeners to buttons
    div.querySelector('.edit-btn').addEventListener('click', () => editItem(item))
    div.querySelector('.delete-btn').addEventListener('click', () => deleteItem(item.id))

    return div
}

// fetch items from API endpoint and populate the content div
const getData = async () => {
    try {
        const response = await fetch('/data')

        if (response.ok) {
            readyStatus.style.display = 'block'
            notReadyStatus.style.display = 'none'

            const data = await response.json()
            console.log('Fetched data:', data)

            // Store all entries globally
            allEntries = data

            if (data.length == 0) {
                contentArea.innerHTML = '<p><i>No data found in the database.</i></p>'
                monthSelect.innerHTML = '<option value="all">All Entries</option>'
                return
            }
            else {
                // Populate month dropdown
                populateMonthDropdown(data)
                
                // Apply current filters
                applyFilters()
            }
        }
        else {
            // If the request failed, show the "not ready" status
            // to inform users that there may be a database connection issue
            notReadyStatus.style.display = 'block'
            readyStatus.style.display = 'none'
            createButton.style.display = 'none'
            contentArea.style.display = 'none'
        }
    } catch (error) {
        console.error('Error fetching data:', error)
        notReadyStatus.style.display = 'block'
    }
}

// Populate month dropdown from entries
const populateMonthDropdown = (entries) => {
    // Get unique months from entries
    const months = new Set()
    
    entries.forEach(entry => {
        if (entry.date) {
            const date = new Date(entry.date)
            const monthYear = date.toLocaleString('en-US', { 
                month: 'long', 
                year: 'numeric',
                timeZone: 'UTC'
            })
            months.add(monthYear)
        }
    })

    // Sort months chronologically (most recent first)
    const sortedMonths = Array.from(months).sort((a, b) => {
        const dateA = new Date(a)
        const dateB = new Date(b)
        return dateB - dateA
    })

    // Clear existing options and add "All Entries"
    monthSelect.innerHTML = '<option value="all">All Entries</option>'

    // Create option for each month
    sortedMonths.forEach(month => {
        const option = document.createElement('option')
        option.value = month
        option.textContent = month
        monthSelect.appendChild(option)
    })
}

// Add event listener for month dropdown change
monthSelect.addEventListener('change', (e) => {
    console.log('Month filter changed to:', e.target.value)
    currentMonth = e.target.value === 'all' ? null : e.target.value
    applyFilters()
})

// Add event listener for feelings dropdown change
feelingsSelect.addEventListener('change', (e) => {
    console.log('Feelings filter changed to:', e.target.value)
    currentFeeling = e.target.value === 'all' ? null : e.target.value
    applyFilters()
})

// Add event listener for weather dropdown change
weatherSelect.addEventListener('change', (e) => {
    console.log('Weather filter changed to:', e.target.value)
    currentWeather = e.target.value === 'all' ? null : e.target.value
    applyFilters()
})

// Add event listener for location dropdown change
locationSelect.addEventListener('change', (e) => {
    console.log('Location filter changed to:', e.target.value)
    currentLocation = e.target.value === 'all' ? null : e.target.value
    applyFilters()
})

// Apply both filters together
const applyFilters = () => {
    let filteredEntries = allEntries

    // Filter by month if selected
    if (currentMonth) {
        filteredEntries = filteredEntries.filter(entry => {
            if (!entry.date) return false
            
            const date = new Date(entry.date)
            const entryMonth = date.toLocaleString('en-US', { 
                month: 'long', 
                year: 'numeric',
                timeZone: 'UTC'
            })
            
            return entryMonth === currentMonth
        })
    }

    // Filter by feeling if selected
    if (currentFeeling) {
        filteredEntries = filteredEntries.filter(entry => {
            return entry.feelings === currentFeeling
        })
    }

    // Filter by weather if selected
    if (currentWeather) {
        filteredEntries = filteredEntries.filter(entry => {
            return entry.weather === currentWeather
        })
    }

    // Filter by location if selected
    if (currentLocation) {
        filteredEntries = filteredEntries.filter(entry => {
            return entry.location === currentLocation
        })
    }

    // Display filtered entries
    displayEntries(filteredEntries)
}

// Display entries (generalized function)
const displayEntries = (entries) => {
    contentArea.innerHTML = ''
    
    if (entries.length === 0) {
        contentArea.innerHTML = '<p><i>No entries found matching the selected filters.</i></p>'
        return
    }

    // Sort entries by date (most recent first)
    const sortedEntries = [...entries].sort((a, b) => {
        if (!a.date && !b.date) return 0
        if (!a.date) return 1
        if (!b.date) return -1
        return new Date(b.date) - new Date(a.date)
    })

    sortedEntries.forEach(item => {
        const itemDiv = renderItem(item)
        contentArea.appendChild(itemDiv)
    })
}

// Revert to the default form title on reset
myForm.addEventListener('reset', () => formHeading.textContent = 'How was your day today?')

// Reset the form when the create button is clicked. 
createButton.addEventListener('click', myForm.reset())

// Load initial data
getData()
