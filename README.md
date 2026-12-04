# Prakhar Piyush · Developer Portfolio

A portfolio of my work in full-stack development, computer vision, and IoT. Explore my skills, education, and projects, then try the interactive demos.

**[Visit the live portfolio ↗](https://prakharpiyush.vercel.app)**

## Technology stack

![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?logo=tailwindcss&logoColor=38BDF8)
![ONNX Runtime](https://img.shields.io/badge/ONNX_Runtime-005CED?logo=onnx&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

## Key features

- **Browser-based image inference.** Upload a tomato leaf photo or try the included sample. Inspect model scores, uncertainty messages, Sobel edges, and Grad-CAM.
- **Interactive IoT simulation.** Explore sensor events, live occupancy counts, and threshold alerts.
- **Responsive portfolio.** Browse project showcases, skills, education, certifications, and contact links on desktop or mobile.

## Featured projects

| Project | What it does |
| --- | --- |
| **Tomato Leaf Disease Detection System** | Runs pretrained MobileNetV2 in the browser with ONNX Runtime Web. |
| **Crowd Density Monitoring & Alert System** | Tracks entries and exits with an ESP32 and infrared sensors, with a Flask API and an interactive simulator. |
| **Student Rental Platform** | Uses Next.js and Supabase for rental listings, authentication, and role-based access. |

## Run locally

With Node.js 22 installed, run:

```bash
git clone https://github.com/PrakharpCse/prakhar-portfolio.git
cd prakhar-portfolio
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The install step prepares the browser inference assets. For a local production preview, run `npm run build` followed by `npm start`.

## Model attribution and limitations

The scanner uses ONNX weights exported from a pretrained MobileNetV2 checkpoint based on Google’s MobileNetV2. The weights are distributed under Apache 2.0. [Pretrained checkpoint](https://huggingface.co/neghani/plantvillage-mobilenetv2/tree/d33601185b32cf05b3942661b8d84ffb86dc48ec) · [Model license](public/models/plant-disease/LICENSE.Apache-2.0.txt)

The scanner supports 10 tomato leaf classifications. It shows the original scores across all 38 model classes and marks a non-tomato winner as **Unsupported Crop**. A small, earlier evaluation across multiple crops found 18/18 correct on clean photographs and 4/18 correct on real-world photographs. These results do not establish tomato-only accuracy or field performance. Use a clear photo of an isolated tomato leaf. High model scores can still be wrong, and Grad-CAM shows coarse model attention.

The sample photograph is from PlantVillage by Sharada P. Mohanty, David P. Hughes, and Marcel Salathé. [Dataset](https://huggingface.co/datasets/mohanty/PlantVillage) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)

## Connect

[GitHub](https://github.com/PrakharpCse) · [LinkedIn](https://www.linkedin.com/in/prakhar-p-1b6291270/)
