const pages = ["home", "careers", "assistant", "opportunities", "resources", "team"];

function showPage(name) {
  if (!pages.includes(name)) return;
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.id === `page-${name}`));
  document.querySelectorAll("[data-page]").forEach(el => {
    if (el.classList.contains("nav-link")) el.classList.toggle("active", el.dataset.page === name);
  });
  document.getElementById("mainNav").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.addEventListener("click", event => {
  const target = event.target.closest("[data-page]");
  if (target) { event.preventDefault(); showPage(target.dataset.page); }
});
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("mainNav").classList.toggle("open");
});

async function loadContent() {
  try {
    const [careerRes, resourceRes] = await Promise.all([fetch("/api/careers"), fetch("/api/resources")]);
    if (!careerRes.ok || !resourceRes.ok) throw new Error("API unavailable");
    const careers = await careerRes.json();
    const resources = await resourceRes.json();
    document.getElementById("careerGrid").innerHTML = careers.map(c => `
      <article class="career-card"><span class="category">${escapeHtml(c.category)}</span><h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(c.description)}</p><b class="muted">Useful skills</b><ul>${c.skills.map(s => `<li>${escapeHtml(s)}</li>`).join("")}</ul><button class="text-link" data-page="assistant" data-career="${escapeHtml(c.title)}">Ask about this role →</button></article>`).join("");
    document.getElementById("resourceGrid").innerHTML = resources.map(r => `
      <article class="resource-card"><span class="category">${escapeHtml(r.type)}</span><h3>${escapeHtml(r.title)}</h3><p>${escapeHtml(r.description)}</p><a class="text-link" href="${escapeAttr(r.url)}" target="_blank" rel="noreferrer">Explore resource ↗</a></article>`).join("");
  } catch {
    document.getElementById("careerGrid").innerHTML = `<p class="muted">Career information is temporarily unavailable. Please refresh the page.</p>`;
    document.getElementById("resourceGrid").innerHTML = `<p class="muted">Resources are temporarily unavailable. Please refresh the page.</p>`;
  }
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function escapeAttr(value) { return escapeHtml(value); }

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
function addMessage(text, type) {
  const node = document.createElement("div");
  node.className = `message ${type === "user" ? "user-message" : "bot-message"}`;
  node.textContent = text;
  chatMessages.appendChild(node);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}
async function sendMessage(text) {
  const clean = text.trim();
  if (!clean) return;
  addMessage(clean, "user");
  chatInput.value = "";
  const waiting = document.createElement("div");
  waiting.className = "message bot-message";
  waiting.textContent = "Pathfinder is thinking…";
  chatMessages.appendChild(waiting);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: clean })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Something went wrong.");
    waiting.textContent = data.reply;
    document.getElementById("chatMode").textContent = data.mode === "ai" ? "AI-powered" : "Demo guidance";
  } catch (error) {
    waiting.textContent = error.message || "I couldn't connect just now. Please try again.";
  }
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

/* ========================================
   PROAPPRENTICE — PAGE EFFECTS
   Initial reveal + sliding navigation
======================================== */

(() => {
  function initialisePageEffects() {
      const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
      ).matches;

      // Run the entrance animation once on initial page load.
      if (!reducedMotion) {
          document.body.classList.add("page-load-intro");

          window.setTimeout(() => {
              document.body.classList.remove("page-load-intro");
          }, 3200);
      }

      // Sliding navigation indicator.
      const nav = document.querySelector(".site-header nav");

      if (!nav) return;

      const links = [...nav.querySelectorAll(".nav-link")];

      if (!links.length) return;

      const getActiveLink = () =>
          nav.querySelector(".nav-link.active") || links[0];

      function moveIndicator(link) {
          if (!link || nav.getClientRects().length === 0) return;

          const navRect = nav.getBoundingClientRect();
          const linkRect = link.getBoundingClientRect();

          nav.style.setProperty(
              "--indicator-x",
              `${linkRect.left - navRect.left}px`
          );

          nav.style.setProperty(
              "--indicator-y",
              `${linkRect.top - navRect.top}px`
          );

          nav.style.setProperty(
              "--indicator-width",
              `${linkRect.width}px`
          );

          nav.style.setProperty(
              "--indicator-height",
              `${linkRect.height}px`
          );

          nav.classList.add("has-indicator");
      }

      links.forEach(link => {
          link.addEventListener("pointerenter", () => {
              moveIndicator(link);
          });

          link.addEventListener("focus", () => {
              moveIndicator(link);
          });

          link.addEventListener("click", () => {
              requestAnimationFrame(() => {
                  moveIndicator(getActiveLink());
              });
          });
      });

      nav.addEventListener("pointerleave", () => {
          moveIndicator(getActiveLink());
      });

      // Track changes to the selected tab and mobile menu.
      const observer = new MutationObserver(() => {
          requestAnimationFrame(() => {
              moveIndicator(getActiveLink());
          });
      });

      observer.observe(nav, {
          attributes: true,
          attributeFilter: ["class"],
          subtree: true
      });

      window.addEventListener("resize", () => {
          moveIndicator(getActiveLink());
      });

      requestAnimationFrame(() => {
          moveIndicator(getActiveLink());
      });
  }

  if (document.readyState === "loading") {
      document.addEventListener(
          "DOMContentLoaded",
          initialisePageEffects,
          { once: true }
      );
  } else {
      initialisePageEffects();
  }
})();


/* ========================================
   FIRST LOAD INTRO ANIMATION
======================================== */

function initialisePageIntro() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
  }

  document.body.classList.add("page-load-intro");

  // Remove the intro class after the animations finish.
  // This ensures tab switching doesn't replay the entrance effect.
  window.setTimeout(() => {
      document.body.classList.remove("page-load-intro");
  }, 3500);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialisePageIntro, {
      once: true
  });
} else {
  initialisePageIntro();
}


/* ========================================
   MISSION SECTION — SCROLL REVEAL
======================================== */

function initialiseMissionReveal() {
  const elements = document.querySelectorAll(
      ".mission-section [data-reveal]"
  );

  if (!elements.length) return;

  // Avoid hiding content for reduced-motion users.
  if (window.matchMedia(
      "(prefers-reduced-motion: reduce)"
  ).matches) {
      return;
  }

  if (!("IntersectionObserver" in window)) {
      return;
  }

  document.body.classList.add("reveal-ready");

  const observer = new IntersectionObserver(
      (entries, currentObserver) => {
          entries.forEach(entry => {
              if (entry.isIntersecting) {
                  entry.target.classList.add("is-visible");

                  // Run the animation only once.
                  currentObserver.unobserve(entry.target);
              }
          });
      },
      {
          threshold: 0.2,
          rootMargin: "0px 0px -50px 0px"
      }  // need to redo animation, phase in 
  );

  elements.forEach(element => {
      observer.observe(element);
  });
}

if (document.readyState === "loading") {
  document.addEventListener(
      "DOMContentLoaded",
      initialiseMissionReveal,
      { once: true }
  );
} else {
  initialiseMissionReveal();
}

// Hover interaction for the three spinning orbital rings
document.querySelectorAll(".hero-orbit").forEach((ring) => {
  let burstTimer;

  ring.addEventListener("pointerenter", (event) => {
      // Only trigger for mouse or pen interaction
      if (event.pointerType === "touch") return;

      clearTimeout(burstTimer);

      // Restart the effect
      ring.classList.remove("is-hover-burst");
      void ring.offsetWidth;
      ring.classList.add("is-hover-burst");

      // Restore normal rotation after 0.5 seconds
      burstTimer = setTimeout(() => {
          ring.classList.remove("is-hover-burst");
      }, 500);
  });
});


// =========================================
// INTERACTIVE TEAM PROFILES
// =========================================

(() => {
  const teamDialog = document.getElementById("teamDialog");
  const dialogName = document.getElementById("teamDialogName");
  const dialogStatement = document.getElementById("teamDialogStatement");
  const dialogPhoto = document.getElementById("teamDialogPhoto");
  const dialogPhotoFrame = document.getElementById("teamDialogPhotoFrame");
  const dialogInitial = document.getElementById("teamDialogInitial");
  const closeButton = document.getElementById("teamDialogClose");

  if (
      !teamDialog ||
      !dialogName ||
      !dialogStatement ||
      !dialogPhoto ||
      !dialogPhotoFrame ||
      !dialogInitial ||
      !closeButton
  ) return;

  // Replace these placeholder statements with each person's own words.
  
const teamStatements = {
  mariam: {
    name: "Mariam",
    image: "mariam.jpg",
    statement: `Hello! My name is Mariam. I'm 18 and currently on a gap year after completing my A Levels in June 2026. I'm applying for apprenticeships and hoping to secure an offer for September 2027.

I have experience tutoring and have been fortunate to take part in work experience and insight days throughout Year 13 and my gap year. I'm passionate about helping others gain valuable insight and feel prepared for their apprenticeship applications. I've attended insight days at GHO Capital and Bloomberg, as well as completing work experience at RBC.

I enjoy learning new things, and my hobbies include henna and drawing. I love helping others and have gained plenty of practice with psychometric tests and online assessments. I'm currently studying for an AEA in Maths and hope to improve my language skills and travel!`
  },

  sophie: {
    name: "Sophie",
    image: "sophie.jpg",
    statement: `Hi, my name is Sophie. I'm 19 and currently on a gap year, hoping to start an apprenticeship next September. I also have a part-time job at M&S.

Through my education and work experience at PMV Planning and Bloomberg LP, I've developed technical, practical and transferable skills, including 2D design (CAD), problem-solving and organisation. I completed my A Levels in Media Studies, Geography and Art & Design.

Football has been a big part of my life. Being part of a team has helped me develop my teamwork and communication skills. I'm also currently working towards my FA Refereeing qualification, which is further developing my decision-making skills.`
  },

  yusra: {
    name: "Yusra",
    image: "yusra.jpg",
    statement: `Hi, I'm Yusra! I'm currently on a gap year and hoping to pursue an apprenticeship in technology. I'd describe myself as determined, observant and expressive. I enjoy exploring new ideas, meeting new people and challenging myself.

During my time as a Junior Software Apprentice at YouView, I gained insight into software development and what it's like to work within a technical team. Through my education and work experience, I've developed my problem-solving, communication and teamwork skills while continuing to build my technical knowledge.

Outside of technology, I enjoy gaming, reading manga and exploring psychology. I'm particularly drawn to stories with complex characters and deeper meanings, as I love questioning things and exploring different perspectives.`
  },

  ismail: {
    name: "Ismail",
    image: "ismail.jpeg",
    statement: `Greetings! I'm Ismail, a gap year student aspiring to become an apprentice in the tech sector. I'm curious, determined and confident. I love socialising, working on group projects and learning something new every day.

I've built a rocket/satellite for the ESA, where I learned about project management, collaboration and applying code to hardware. I also completed an internship at the House of Lords, where I learned about cybersecurity within the UK Government. I've built my own database encryption system using government-level encryption developed by the NSA.

I also run a data centre in my bedroom! I self-host my own AI, which automates many things on my server, including cloud storage and monitoring systems. It also helps me organise my day-to-day life through email management, calendar scheduling and booking reservations.

One hobby I take pride in is trains. I know most of the rolling stock currently running in the UK and have memorised the entire Tube map. Test me if you can!`
  }
};


  // Open the relevant person's profile.
  document.querySelectorAll(".team-card-trigger").forEach((card) => {
      card.addEventListener("click", () => {
          const member = teamStatements[card.dataset.teamMember];

          if (!member) return;

          dialogName.textContent = member.name;
          dialogStatement.textContent = member.statement;
          dialogInitial.textContent = member.name.charAt(0).toUpperCase();

          // Reset the previous image state.
          dialogPhotoFrame.classList.remove("has-image");
          dialogPhoto.removeAttribute("src");

          // Show the image when it loads successfully.
          dialogPhoto.onload = () => {
              dialogPhotoFrame.classList.add("has-image");
          };

          // Keep the initial visible if the image is missing.
          dialogPhoto.onerror = () => {
              dialogPhotoFrame.classList.remove("has-image");
          };

          dialogPhoto.src = member.image;
          dialogPhoto.alt = `${member.name}'s photograph`;

          teamDialog.showModal();
      });
  });

  // Close using the X button.
  closeButton.addEventListener("click", () => {
      teamDialog.close();
  });

  // Close when clicking outside the dialog.
  teamDialog.addEventListener("click", (event) => {
      if (event.target === teamDialog) {
          teamDialog.close();
      }
  });
})();

// Load profile images when available.
// If an image is missing, the person's initial remains visible.
document.querySelectorAll(".team-photo img").forEach((image) => {
  const showImage = () => {
      image.parentElement.classList.add("has-image");
  };

  image.addEventListener("load", showImage, { once: true });

  image.addEventListener("error", () => {
      image.remove();
  }, { once: true });

  if (image.complete && image.naturalWidth > 0) {
      showImage();
  }
});


// ================================================
// PROAPPRENTICE - OPPORTUNITIES
// Static demo data transcribed from supplied image
// ================================================

(() => {
  const opportunities = [
      {
          company: "Capgemini",
          role: "Work Experience",
          opens: "2026-11-24",
          closes: "2026-12-08",
          tags: ["CV", "WA"]
      },
      {
          company: "MBDA",
          role: "Software Work Experience Bristol - 2027",
          opens: "2026-11-16",
          closes: "2026-12-16",
          tags: ["CV"]
      },
      {
          company: "IntoUniversity",
          role: "Big City Bright Future",
          opens: "",
          closes: "",
          tags: []
      },
      {
          company: "Accenture",
          role: "Unlocking Potential: Social Impact Week 2027",
          opens: "2026-11-02",
          closes: "2026-11-30",
          tags: ["WA"]
      },
      {
          company: "Compare The Market",
          role: "Systems Engineer Apprentice",
          opens: "2026-12-01",
          closes: "2026-12-22",
          tags: ["CV", "CL"]
      },
      {
          company: "Transport for London",
          role: "Software Testing Level 4 Apprenticeship",
          opens: "2026-12-01",
          closes: "",
          tags: ["CV"]
      },
      {
          company: "Bank of America",
          role: "Global Technology - 2027 Apprentice",
          opens: "2026-11-30",
          closes: "2027-02-14",
          prep: "BAML Prep",
          tags: ["CV", "WA"]
      },
      {
          company: "Deutsche Bank",
          role: "Apprenticeship Programme 2027",
          opens: "2026-11-30",
          closes: "2027-02-21",
          prep: "Cappfinity",
          tags: ["CV"]
      },
      {
          company: "Anglian Water",
          role: "2027 Apprenticeship Programme",
          opens: "2026-11-26",
          closes: "2026-12-11",
          tags: ["CV"]
      },
      {
          company: "Molson Coors",
          role: "Data Insights Apprentice",
          opens: "2026-11-26",
          closes: "",
          tags: ["CV"]
      },
      {
          company: "AJ Bell",
          role: "Degree Apprenticeship",
          opens: "2026-11-24",
          closes: "2027-02-28",
          tags: ["CV", "CL"]
      },
      {
          company: "Mace Construct",
          role: "2027 Apprenticeship",
          opens: "2026-11-24",
          closes: "",
          tags: ["CV"]
      },
      {
          company: "Cisco",
          role: "IT Degree Apprentice (Level 6)",
          opens: "2026-11-16",
          closes: "",
          tags: ["CV", "CL"]
      },
      {
          company: "St James's Place",
          role: "Apprenticeship Programme",
          opens: "2026-11-16",
          closes: "2027-01-08",
          tags: ["CV"]
      },
      {
          company: "CGI",
          role: "Software Engineering Degree Apprenticeship - Manchester Metropolitan University 2027",
          opens: "2026-11-11",
          closes: "",
          tags: ["CV"]
      },
      {
          company: "IBM",
          role: "Digital & Technology Solutions Apprenticeship 2027",
          opens: "2026-11-09",
          closes: "",
          tags: ["CV"]
      },
      {
          company: "Amazon",
          role: "2027 Apprentice",
          opens: "2026-11-06",
          closes: "",
          tags: ["CV"]
      },
      {
          company: "PA Consulting",
          role: "2027 Apprentice - Digital",
          opens: "2026-11-05",
          closes: "",
          prep: "Talent-Q",
          tags: ["CV"]
      },
      {
          company: "Lloyds Banking Group",
          role: "Professional Apprenticeship Programme",
          opens: "2026-11-03",
          closes: "2026-12-16",
          prep: "SHL",
          tags: ["CV"]
      },
      {
          company: "Morgan Stanley",
          role: "2027 Technology Degree Apprenticeship",
          opens: "2026-11-02",
          closes: "",
          prep: "Cut-e",
          tags: ["CV", "CL"]
      },
      {
          company: "Nestlé",
          role: "IT Apprentice",
          opens: "2026-11-02",
          closes: "",
          tags: ["CV", "CL"]
      },
      {
          company: "Babcock",
          role: "2027 Degree Apprenticeship",
          opens: "2026-10-28",
          closes: "2026-12-08",
          tags: ["CV", "CL"]
      },
      {
          company: "Legal & General",
          role: "Apprenticeship - Asset Management Data Programme - 2027",
          opens: "2026-10-28",
          closes: "",
          tags: ["CV", "CL"]
      },
      {
          company: "UBS",
          role: "2027 Apprenticeship - Group Technology Office",
          opens: "2026-10-26",
          closes: "",
          prep: "Talent-Q",
          tags: ["CV"]
      },
      {
          company: "Leonardo",
          role: "Degree Apprentice",
          opens: "2026-10-23",
          closes: "",
          tags: ["CV", "CL"]
      },
      {
          company: "Oliver Wyman",
          role: "Data & Analytics Apprenticeship 2027",
          opens: "2026-10-20",
          closes: "2027-03-12",
          prep: "Oliver Wyman Prep",
          tags: ["CV", "CL"]
      },
      {
          company: "Capgemini",
          role: "Digital and Technology Solutions Degree Apprenticeship 2027",
          opens: "2026-10-15",
          closes: "",
          tags: ["CV", "CL", "WA"]
      },
      {
          company: "EY",
          role: "Degree Apprenticeship - September 2027",
          opens: "2026-10-15",
          closes: "",
          prep: "Cappfinity",
          tags: ["CV"]
      },
      {
          company: "Thales",
          role: "2027 Apprenticeship",
          opens: "2026-10-05",
          closes: "2027-02-17",
          tags: ["CV"]
      },
      {
          company: "Neptune North",
          role: "2027 Digital and Technology Solutions Degree Apprenticeship",
          opens: "2026-10-01",
          closes: "",
          tags: ["CV", "CL"]
      },
      {
          company: "Dole",
          role: "Apprentice Software Developer",
          opens: "2026-09-30",
          closes: "",
          tags: ["CV", "CL", "WA"]
      },
      {
          company: "Goldman Sachs",
          role: "2027 Engineering Apprentice Programme",
          opens: "2026-09-23",
          closes: "",
          prep: "Goldman Sachs Prep",
          tags: ["CV", "CL"]
      },
      {
          company: "RSM",
          role: "Audit Data Analytics School Leaver 2027",
          opens: "2026-09-01",
          closes: "",
          tags: ["CV"]
      }
  ];

  const cardsContainer = document.getElementById("opportunityCards");

  // Only run this feature if the Opportunities page exists.
  if (!cardsContainer) return;

  // Safely display text from the data.
  function escapeHTML(value) {
      return String(value).replace(/[&<>"']/g, character => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
      })[character]);
  }

  // Format dates for display.
  function formatDate(dateString) {
      if (!dateString) return "Not listed";

      const [year, month, day] = dateString.split("-").map(Number);

      return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "2-digit"
      });
  }

  // Create company initials for the icon.
  function getCompanyInitials(company) {
      return company
          .split(/\s+/)
          .map(word => word.charAt(0))
          .join("")
          .slice(0, 2)
          .toUpperCase();
  }

  // Generate all opportunity cards.
  cardsContainer.innerHTML = opportunities.map((item, index) => {
      const coverLetter = item.tags.includes("CL")
          ? "required"
          : item.tags.length
              ? "not-required"
              : "unknown";

      const requirementTags = item.tags.length
          ? item.tags.map(tag =>
              `<span class="opp-tag">${escapeHTML(tag)}</span>`
            ).join("")
          : `<span class="opp-tag opp-tag-no">Not listed</span>`;

      const prepHTML = item.prep
          ? `<span class="opp-prep">Preparation: ${escapeHTML(item.prep)}</span>`
          : "";

      return `
          <article
              class="opportunity-card"
              data-index="${index}"
              data-status="not-started"
              data-cover-letter="${coverLetter}"
              data-opens="${item.opens}"
              data-opened="${item.opens}"
              data-closes="${item.closes}"
          >

              <div class="opp-card-main">

                  <div class="opp-company-icon">
                      ${escapeHTML(getCompanyInitials(item.company))}
                  </div>

                  <div class="opp-company-info">

                      <div class="opp-company-heading">
                          <h3>${escapeHTML(item.company)}</h3>
                          <span class="opp-open-badge" data-open-badge>
                              Checking...
                          </span>
                      </div>

                      <p class="opp-role">
                          ${escapeHTML(item.role)}
                      </p>

                      ${prepHTML}

                  </div>
              </div>

              <div class="opp-dates">

                  <div>
                      <span>APPLICATION OPENS</span>
                      <strong>${formatDate(item.opens)}</strong>
                  </div>

                  <div>
                      <span>APPLICATION CLOSES</span>
                      <strong>${formatDate(item.closes)}</strong>
                  </div>

              </div>

              <div class="opp-requirements">

                  <span class="opp-requirements-title">
                      APPLICATION REQUIREMENTS
                  </span>

                  <div class="opp-tags">
                      ${requirementTags}
                  </div>

              </div>

              <div class="opp-card-footer">

                  <label>
                      My status

                      <select class="opp-card-status">
                          <option value="not-started">Not started</option>
                          <option value="interested">Interested</option>
                          <option value="preparing">Preparing application</option>
                          <option value="applied">Applied</option>
                          <option value="assessment">Online assessment</option>
                          <option value="interview">Interview</option>
                          <option value="offer">Offer received</option>
                          <option value="unsuccessful">Unsuccessful</option>
                      </select>
                  </label>

              </div>

          </article>
      `;
  }).join("");

  // ==========================================
  // FILTERS AND SEARCH
  // ==========================================

  const cards = [...cardsContainer.querySelectorAll(".opportunity-card")];

  const statusFilter = document.getElementById("oppFilterStatus");
  const openFilter = document.getElementById("oppFilterOpen");
  const coverLetterFilter = document.getElementById("oppFilterCL");
  const searchInput = document.getElementById("oppSearch");
  const clearButton = document.getElementById("oppClearFilters");
  const resultsCount = document.getElementById("oppResultsCount");
  const noResults = document.getElementById("oppNoResults");

  if (
      !statusFilter ||
      !openFilter ||
      !coverLetterFilter ||
      !searchInput ||
      !clearButton ||
      !resultsCount ||
      !noResults
  ) {
      return;
  }

  const RECENTLY_OPENED_DAYS = 14;
  const DAY_IN_MS = 24 * 60 * 60 * 1000;

  // Determine the opening state of a programme.
  function getProgrammeState(card, now) {
      const opens = card.dataset.opens;
      const closes = card.dataset.closes;

      if (!opens) return "unknown";

      const openingDate = new Date(`${opens}T00:00:00`);

      if (Number.isNaN(openingDate.getTime())) return "unknown";

      if (now < openingDate) return "upcoming";

      // No closing date means the screenshot did not list one.
      if (!closes) return "no-deadline";

      const closingDate = new Date(`${closes}T23:59:59`);

      if (Number.isNaN(closingDate.getTime())) return "unknown";

      return now <= closingDate ? "open" : "closed";
  }

  // Update each card's open-status badge.
  function updateOpenBadge(card, now) {
      const badge = card.querySelector("[data-open-badge]");
      if (!badge) return;

      const state = getProgrammeState(card, now);

      badge.classList.remove(
          "is-open",
          "is-upcoming",
          "is-closed"
      );

      const labels = {
          open: "OPEN NOW",
          upcoming: "OPENING SOON",
          closed: "CLOSED",
          "no-deadline": "NO DEADLINE LISTED",
          unknown: "DATES NOT LISTED"
      };

      badge.textContent = labels[state];

      if (state === "open") badge.classList.add("is-open");
      if (state === "upcoming") badge.classList.add("is-upcoming");
      if (state === "closed") badge.classList.add("is-closed");
  }

  // Apply all filters together.
  function applyOpportunityFilters() {
      const now = new Date();

      const selectedStatus = statusFilter.value;
      const selectedOpenState = openFilter.value;
      const selectedCoverLetter = coverLetterFilter.value;
      const searchTerm = searchInput.value.trim().toLowerCase();

      let visibleCount = 0;

      cards.forEach(card => {
          updateOpenBadge(card, now);

          const programmeState = getProgrammeState(card, now);
          const status = card.dataset.status;
          const coverLetter = card.dataset.coverLetter;

          const openedAt = card.dataset.opened
              ? new Date(`${card.dataset.opened}T00:00:00`)
              : null;

          const isRecentlyOpened =
              openedAt &&
              !Number.isNaN(openedAt.getTime()) &&
              now >= openedAt &&
              now - openedAt <= RECENTLY_OPENED_DAYS * DAY_IN_MS &&
              programmeState !== "closed";

          const matchesStatus =
              selectedStatus === "all" ||
              status === selectedStatus;

          const matchesOpenState =
              selectedOpenState === "all" ||
              (
                  selectedOpenState === "open" &&
                  programmeState === "open"
              ) ||
              (
                  selectedOpenState === "recent" &&
                  isRecentlyOpened
              );

          const matchesCoverLetter =
              selectedCoverLetter === "all" ||
              coverLetter === selectedCoverLetter;

          const matchesSearch =
              card.textContent.toLowerCase().includes(searchTerm);

          const shouldShow =
              matchesStatus &&
              matchesOpenState &&
              matchesCoverLetter &&
              matchesSearch;

          card.hidden = !shouldShow;

          if (shouldShow) visibleCount++;
      });

      resultsCount.textContent = visibleCount;
      noResults.hidden = visibleCount !== 0;
  }

  // Personal status dropdowns.
  cards.forEach(card => {
      const statusSelect = card.querySelector(".opp-card-status");

      if (!statusSelect) return;

      statusSelect.addEventListener("change", () => {
          card.dataset.status = statusSelect.value;
          applyOpportunityFilters();
      });
  });

  // Filter and search listeners.
  statusFilter.addEventListener("change", applyOpportunityFilters);
  openFilter.addEventListener("change", applyOpportunityFilters);
  coverLetterFilter.addEventListener("change", applyOpportunityFilters);
  searchInput.addEventListener("input", applyOpportunityFilters);

  // Clear filters without resetting personal statuses.
  clearButton.addEventListener("click", () => {
      statusFilter.value = "all";
      openFilter.value = "all";
      coverLetterFilter.value = "all";
      searchInput.value = "";

      applyOpportunityFilters();
  });

  // Initial display.
  applyOpportunityFilters();
})();

/* =================================
   ACCESSIBILITY - TEXT TO SPEECH
================================= */

(() => {
    const startButton = document.getElementById("tts-start");
    const pauseButton = document.getElementById("tts-pause");
    const resumeButton = document.getElementById("tts-resume");
    const stopButton = document.getElementById("tts-stop");
    const status = document.getElementById("tts-status");
  
    if (!startButton || !pauseButton || !resumeButton || !stopButton) {
      return;
    }
  
    if (!("speechSynthesis" in window) ||
        !("SpeechSynthesisUtterance" in window)) {
      status.textContent =
        "Text to speech is not supported in this browser.";
  
      startButton.disabled = true;
      return;
    }
  
    const speech = window.speechSynthesis;
  
    let chunks = [];
    let currentChunk = 0;
    let session = 0;
  
    function updateControls(state) {
      pauseButton.disabled = state !== "playing";
      resumeButton.disabled = state !== "paused";
      stopButton.disabled =
        state !== "playing" && state !== "paused";
    }
  
    function getPageText() {
      const mainContent =
        document.querySelector("main") ||
        document.querySelector("#main-content") ||
        document.body;
  
      const clone = mainContent.cloneNode(true);
  
      clone.querySelectorAll(
        "script, style, nav, header, footer, aside, " +
        "button, input, textarea, select, " +
        "[aria-hidden='true'], [hidden], .tts-widget"
      ).forEach(element => element.remove());
  
      // Replace images with their alternative text.
      clone.querySelectorAll("img").forEach(image => {
        const alt = image.getAttribute("alt");
        image.replaceWith(
          document.createTextNode(alt ? ` ${alt} ` : " ")
        );
      });
  
      const blockTags = new Set([
        "ADDRESS", "ARTICLE", "BLOCKQUOTE", "BR",
        "DIV", "FIGCAPTION", "FIGURE",
        "H1", "H2", "H3", "H4", "H5", "H6",
        "LI", "MAIN", "OL", "P", "SECTION",
        "TABLE", "TR", "UL"
      ]);
  
      function extractText(node) {
        if (node.nodeType === Node.TEXT_NODE) {
          return node.nodeValue;
        }
  
        if (node.nodeType !== Node.ELEMENT_NODE &&
            node.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) {
          return "";
        }
  
        const tag = node.tagName;
  
        if (tag === "BR") {
          return "\n";
        }
  
        const content = Array.from(node.childNodes)
          .map(extractText)
          .join("");
  
        return blockTags.has(tag)
          ? `\n${content}\n`
          : content;
      }
  
      return extractText(clone)
        .replace(/[ \t]+/g, " ")
        .replace(/ *\n */g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    }
  
    function splitText(text, maxLength = 1400) {
      const result = [];
  
      while (text.length > maxLength) {
        let splitAt = text.lastIndexOf("\n", maxLength);
  
        if (splitAt < maxLength / 2) {
          splitAt = text.lastIndexOf(" ", maxLength);
        }
  
        if (splitAt < maxLength / 2) {
          splitAt = maxLength;
        }
  
        result.push(text.slice(0, splitAt).trim());
        text = text.slice(splitAt).trim();
      }
  
      if (text) {
        result.push(text);
      }
  
      return result;
    }
  
    function speakNext(activeSession) {
      if (activeSession !== session) return;
  
      if (currentChunk >= chunks.length) {
        status.textContent = "Finished reading the page.";
        updateControls("finished");
        return;
      }
  
      const utterance = new SpeechSynthesisUtterance(
        chunks[currentChunk]
      );
  
      utterance.lang = document.documentElement.lang || "en-GB";
      utterance.rate = 1;
  
      utterance.onend = () => {
        if (activeSession !== session) return;
  
        currentChunk++;
        speakNext(activeSession);
      };
  
      utterance.onerror = event => {
        if (activeSession !== session) return;
  
        if (event.error === "canceled" ||
            event.error === "interrupted") {
          return;
        }
  
        status.textContent = "There was a problem reading the page.";
        updateControls("finished");
      };
  
      speech.speak(utterance);
    }
  
    startButton.addEventListener("click", () => {
      const text = getPageText();
  
      if (!text) {
        status.textContent = "There is no page content to read.";
        return;
      }
  
      session++;
      speech.cancel();
  
      chunks = splitText(text);
      currentChunk = 0;
  
      status.textContent = "Reading the page aloud.";
      updateControls("playing");
  
      speakNext(session);
    });
  
    pauseButton.addEventListener("click", () => {
      speech.pause();
  
      status.textContent = "Reading paused.";
      updateControls("paused");
    });
  
    resumeButton.addEventListener("click", () => {
      speech.resume();
  
      status.textContent = "Reading resumed.";
      updateControls("playing");
    });
  
    stopButton.addEventListener("click", () => {
      session++;
      speech.cancel();
  
      currentChunk = 0;
  
      status.textContent = "Reading stopped.";
      updateControls("stopped");
    });
  
    updateControls("stopped");
  })();
