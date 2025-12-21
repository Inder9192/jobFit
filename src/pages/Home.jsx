import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="home-hero page-scrollable">
      <div className="home-hero-bg">
        <div className="bg-layer layer-1" />
        <div className="bg-layer layer-2" />
        <div className="bg-blobs">
          <svg className="blob blob-1" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg"><path d="M120,-163C160,-141,200,-105,207,-60C214,-15,188,36,158,83C128,130,95,172,50,196C5,220,-51,227,-95,205C-139,183,-171,132,-192,78C-212,24,-221,-34,-198,-77C-176,-119,-122,-146,-75,-168C-28,-190,14,-207,59,-203C103,-200,157,-186,120,-163Z" fill="#16a34a" opacity="0.12"/></svg>
          <svg className="blob blob-2" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg"><path d="M103,-137C136,-119,170,-92,184,-58C198,-23,192,18,168,55C144,93,103,126,61,148C19,170,-24,181,-67,171C-111,160,-154,128,-180,88C-206,48,-215,0,-203,-42C-191,-84,-158,-122,-114,-144C-71,-165,-36,-170,3,-176C42,-181,84,-186,103,-137Z" fill="#0ea5a1" opacity="0.10"/></svg>
        </div>
        <div className="floating-cards">
          <div className="card card-1" />
          <div className="card card-2" />
          <div className="card card-3" />
        </div>
      </div>

      <div className="hero-inner page-content">
        <div className="hero-left">
          <h1 className="hero-title">JobFit — ATS Resume Matcher</h1>
          <p className="hero-sub">Turn your resume into an interview magnet — paste a job description, upload your resume, and get a clear ATS score with recommendations.</p>

          <div className="hero-ctas">
            <Link to="/dashboard" className="btn primary">Analyze Resume</Link>
            <Link to="/about" className="btn ghost">How it works</Link>
          </div>

          <div className="hero-features">
            <div className="hf">AI JD parsing</div>
            <div className="hf">PDF resume parsing</div>
            <div className="hf">ATS scoring & tips</div>
          </div>
        </div>

        <div className="hero-right">
          <div className="mock-resume">
            <div className="mr-header" />
            <div className="mr-line" />
            <div className="mr-line short" />
            <div className="mr-block" />
          </div>
        </div>
      </div>

      <section className="home-features page-content">
        <div className="feature">
          <h3>AI Job Description Parsing</h3>
          <p>Automatically extract required skills, keywords, and responsibilities from any JD.</p>
        </div>
        <div className="feature">
          <h3>PDF Resume Parsing</h3>
          <p>Upload your resume and get a structured resume profile for accurate matching.</p>
        </div>
        <div className="feature">
          <h3>ATS Scoring & Recommendations</h3>
          <p>Get a clear ATS score and actionable recommendations to improve your match.</p>
        </div>
      </section>
    </div>
  );
}
