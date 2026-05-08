let prompt = document.querySelector("#prompt")
let submit = document.querySelector("#submit")
let chatContainer = document.querySelector("#chat-container")
let imagebtn = document.querySelector("#image")
let image = document.querySelector("#image img")
let imageinput = document.querySelector("#image input")


// script.js
const Api_Url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`
let user = {
    message: null,
    file: {
        mime_type: null,
        data: null
    }
}


async function generateResponse(aiChatBox) {
    let RequestOption = {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            contents: [
                {
                    parts: [
                        { text: user.message },
                        ...(user.file.data ? [{ "inline_data": user.file }] : [])
                    ]
                }
            ]
        })
    }

    try {
        let response = await fetch(Api_Url, RequestOption)

        let data = await response.json()
        console.log("Full API response:", data)

        if (!response.ok) {
            let errMsg = data?.error?.message || "HTTP Error: " + response.status
            aiChatBox.querySelector(".ai-chat-area").innerHTML = "⚠️ API Error: " + errMsg
            return
        }

        let apiResponse = "No response from AI"

        if (data.candidates && data.candidates.length > 0) {
            apiResponse = marked.parse(data.candidates[0].content.parts[0].text.trim())
        } else if (data.error) {
            apiResponse = "⚠️ " + data.error.message
        }

        aiChatBox.querySelector(".ai-chat-area").innerHTML = apiResponse

    } catch (error) {
        console.error("Fetch error:", error)
        aiChatBox.querySelector(".ai-chat-area").innerHTML = "⚠️ Network Error: " + error.message
    }
    finally {
        chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: "smooth" })
        image.src = 'image.svg'
        image.classList.remove("choose")
        user.file = {}
    }
}

function createChatBox(html, classes) {
    let div = document.createElement("div")
    div.innerHTML = html
    div.classList.add(classes)
    return div
}

function handleChatResponse(usermessage) {
    if (!usermessage.trim()) return
    user.message = usermessage

    let html = `
<img src="me.png" alt="" id="userImage" width="8%">
<div class="user-chat-area">
${user.message}
${user.file.data ? `<img src="data:${user.file.mime_type};base64,${user.file.data}" class="chooseimg" />` : ""}
</div>`

    prompt.value = ""

    let userChatBox = createChatBox(html, "user-chat-box")
    chatContainer.appendChild(userChatBox)

    chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: "smooth" })

    setTimeout(() => {
        let html = `
        <img src="aiImage.png" alt="" id="aiImage" width="10%">
        <div class="ai-chat-area">
            <img src="loding.gif" alt="" class="load" width="50px">
        </div>`

        let aiChatBox = createChatBox(html, "ai-chat-box")
        chatContainer.appendChild(aiChatBox)

        generateResponse(aiChatBox)

    }, 600)
}


prompt.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && prompt.value.trim() !== "") {
        e.preventDefault()
        handleChatResponse(prompt.value)
    }
})

submit.addEventListener("click", () => {
    handleChatResponse(prompt.value)
})

imageinput.addEventListener("change", () => {
    const file = imageinput.files[0]
    if (!file) return
    let reader = new FileReader()
    reader.onload = (e) => {
        let base64string = e.target.result.split(",")[1]
        user.file = {
            mime_type: file.type,
            data: base64string
        }
        image.src = `data:${user.file.mime_type};base64,${user.file.data}`
        image.classList.add("choose")
    }
    reader.readAsDataURL(file)
})

imagebtn.addEventListener("click", () => {
    imagebtn.querySelector("input").click()
})