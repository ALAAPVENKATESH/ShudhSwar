# ShudhSwar

A real-time Carnatic music pitch detection app for practicing swaras with precision.

## Features

- **Real-time Pitch Detection** - Detect swaras instantly using your microphone
- **Carnatic Swara Display** - Shows swaras in traditional Carnatic notation (Sa, Ri, Ga, Ma, Pa, Da, Ni)
- **Cents Deviation** - Measure pitch accuracy with precise cents display
- **Adjustable Shruti** - Set your reference pitch from C to B
- **Built-in Tanpura** - Practice with an integrated tanpura drone
- **Minimal Design** - Clean, distraction-free interface for focused practice

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Web Audio API

## Getting Started

### Prerequisites

- Node.js & npm - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

### Installation

```sh
# Clone the repository
git clone <YOUR_GIT_URL>

# Navigate to the project directory
cd <YOUR_PROJECT_NAME>

# Install dependencies
npm install

# Start the development server
npm run dev
```

## Usage

1. **Select your Shruti** - Choose your reference pitch (default: C)
2. **Start Listening** - Tap the microphone button to begin pitch detection
3. **Practice** - Sing or play and see real-time swara detection with cents deviation
4. **Use Tanpura** - Switch to the Tanpura tab and play the drone for accompaniment

## Browser Support

Works best on modern browsers with Web Audio API support:
- Chrome (recommended)
- Firefox
- Safari
- Edge

## License

MIT
