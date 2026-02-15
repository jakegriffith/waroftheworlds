# Murmur: The War of the Worlds Social Media Archive

**Murmur** is an interactive web experience that reimagines the 1938 "War of the Worlds" radio broadcast as a modern social media timeline. By simulating the rapid spread of information—and misinformation—during a crisis, it explores how the panic of Grover's Mill might unfold in the age of algorithms, viral content, and instant reaction.

## 📖 About the Project

On October 30, 1938, Orson Welles and the Mercury Theatre on the Air broadcast a radio adaptation of H.G. Wells' *The War of the Worlds*. The realistic breaking news format reportedly caused panic among listeners who believed a Martian invasion was actually taking place.

**Murmur** asks the question: *What if it happened today?*

The application presents a fictional "social media archive" recovered from that night. Users watch as a mundane evening of weather reports and astronomy photos devolves into chaos. The narrative highlights the tension between scientific expertise, sensationalist "breaking news" accounts, and the algorithmic amplification of fear.

### Key Features
- **Real-time Feed Simulation:** Posts appear dynamically based on a timed sequence, mimicking the pacing of a live event.
- **Interactive Narrative:** The experience pauses at critical moments, prompting the user to interact with the feed (e.g., "sharing" a post or clicking "see less").
- **Algorithmic Commentary:** User choices subtly influence the feed, demonstrating how algorithms can suppress nuanced truth in favor of engaging hysteria.
- **Responsive Design:** Modeled after a mobile social media interface for an authentic "doomscrolling" experience.

## 🛠️ Technical Implementation

The project is built using vanilla HTML, CSS, and JavaScript, with no external frameworks or dependencies.

### File Structure
- `index.html`: The main entry point containing the app shell (phone frame, header, navigation) and templates.
- `css/styles.css`: Contains all styling, including animations for the feed, the "dark mode" aesthetic, and responsive mobile-first layout.
- `js/data.js`: Stores the narrative content. It contains an array of `feedPosts` (the content) and `timelineEvents` (the timing and sequence logic).
- `js/feed.js`: The core engine. It handles the timing loop, renders posts to the DOM, manages notifications, and controls the auto-scroll behavior.
- `js/interactions.js`: Manages user inputs, such as clicking "Share" or "See Less," and handles the logic for how these actions visually affect the feed (e.g., burying specific posts).

### Narrative Logic
The timeline is driven by a Javascript event loop defined in `js/feed.js`. Events are scheduled relative to a start time. The feed automatically pauses at specific "decision points":
1. **The Skeptic:** Users are prompted to click "See Less" on a scientist's post attempting to calm the public.
2. **The Viral Panic:** Users are prompted to "Share" a sensationalist post claiming the invaders are "NOT HUMAN."

These interactions track whether the user contributed to the spread of misinformation.

## 🚀 How to Run

Since this is a static web project, you can run it directly in any modern web browser.

1. **Clone or Download** the repository.
2. Open the project folder.
3. Double-click `index.html` to open it in your default browser.

For the best experience, use a mobile device or the "Device Mode" in your browser's developer tools to simulate a phone screen.

## 🎨 Design & Credits

- **Fonts:** Uses 'Playfair Display' for the title cards to evoke a classic, slightly historical feel, contrasting with the modern sans-serif system fonts of the social feed.
- **Content:** Adapted from the original 1938 radio script by Howard Koch, modernizing the dialogue for a text-based medium.

## 📄 License

This project is an educational and artistic experiment. The original *War of the Worlds* radio broadcast is in the public domain. This interactive adaptation is open source.
