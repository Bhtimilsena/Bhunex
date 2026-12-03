/*
 * Bhunex FAQ chatbot
 * ------------------
 * Runs entirely in the visitor's browser: no server, no API key, no cost.
 * It matches the visitor's question against the FAQ list below and replies
 * with the best answer. If nothing matches, it offers WhatsApp instead.
 *
 * To change an answer, edit the FAQS list. Each entry has:
 *   keywords - words or phrases that point to this answer
 *              ("automat*" means any word starting with "automat")
 *   weight   - how strongly those keywords count (higher wins ties)
 *   answer   - text: paragraphs, list: bullet points (optional),
 *              after: closing line (optional), links: buttons (optional)
 */
(function () {
  'use strict';

  const WHATSAPP_NUMBER = '61420717327';
  const EMAIL = 'Bhupeen123@gmail.com';
  const waLink = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

  // Reusable link buttons
  const LINK = {
    services: { label: 'View services', href: '#services' },
    contactForm: { label: 'Contact form', href: '#contact' },
    book: { label: 'Book a consultation', href: '#contact', service: 'Book a Consultation' },
    whatsapp: { label: 'Chat on WhatsApp', href: waLink('Hello Bhunex AI, I have a question.'), external: true },
    email: { label: 'Email us', href: 'mailto:' + EMAIL },
    linkedin: { label: 'LinkedIn', href: 'https://www.linkedin.com/company/95758660/', external: true },
    programs: { label: 'View programs', href: '#programs' },
    team: { label: 'Meet Our Team', href: 'team.html' },
    careers: { label: 'View careers', href: 'careers.html' },
  };
  const serviceLink = (label, service) => ({ label, href: '#contact', service });

  // ===== FAQ answers (edit here) =====
  const FAQS = [
    {
      id: 'pricing',
      weight: 3,
      keywords: ['price*', 'cost*', 'how much', 'quote*', 'fee', 'fees', 'charge*', 'rate', 'rates', 'budget', 'expensive', 'cheap', 'afford*'],
      answer: {
        text: ['Pricing depends on what you need, so we prepare a quote for each project rather than using fixed prices.',
          'Send us a short description of what you’re looking for and we’ll get back to you with a quote.'],
        links: [LINK.book, LINK.whatsapp],
      },
    },
    {
      id: 'careers',
      weight: 3,
      keywords: ['careers', 'career at', 'job', 'jobs', 'vacanc*', 'are you hiring', 'work for', 'work at', 'join your', 'join bhunex', 'job opening*', 'openings', 'position*', 'employment', 'internship*', 'cv', 'resume', 'apply for'],
      answer: {
        text: ['Thanks for your interest in working with Bhunex!',
          'Open roles will be listed on our Careers page as they become available. You can apply there with your resume and cover letter, in areas such as AI, automation, cybersecurity, managed IT, web and mobile development.'],
        links: [LINK.careers, LINK.linkedin],
      },
    },
    {
      id: 'booking',
      weight: 3,
      keywords: ['book', 'booking', 'consultation*', 'consult', 'appointment*', 'meeting', 'schedule', 'get started', 'start a project', 'hire', 'hiring'],
      answer: {
        text: ['You can book a consultation in two ways:'],
        list: ['Fill in the contact form and choose “Book a Consultation”', 'Message us on WhatsApp'],
        after: 'Tell us a little about your business and what you need, and we’ll arrange a time.',
        links: [LINK.book, LINK.whatsapp],
      },
    },
    {
      id: 'ai',
      weight: 2,
      keywords: ['ai', 'artificial intelligence', 'chatbot*', 'chat bot', 'virtual assistant*', 'agent', 'agents', 'generative', 'gpt', 'chatgpt', 'copilot', 'machine learning', 'business intelligence', 'llm'],
      answer: {
        text: ['Our Artificial Intelligence services help you put AI to work in your business:'],
        list: ['AI Consulting & Strategy', 'AI Chatbots & Virtual Assistants', 'AI Agents & Intelligent Solutions', 'Generative AI Integration', 'Custom AI Solutions', 'AI-Powered Business Intelligence'],
        links: [serviceLink('Ask about AI', 'Artificial Intelligence'), LINK.services],
      },
    },
    {
      id: 'automation',
      weight: 2,
      keywords: ['automat*', 'workflow*', 'n8n', 'power automate', 'crm', 'erp', 'integrat*', 'api', 'apis', 'repetitive', 'manual task*'],
      answer: {
        text: ['Our Business Automation services take repetitive work off your team’s plate:'],
        list: ['Workflow & Process Automation', 'AI-Powered Business Automation', 'Microsoft 365 Automation', 'CRM & ERP Automation', 'System Integration & API Development', 'Automated Email & Customer Support'],
        links: [serviceLink('Ask about automation', 'Business Automation'), LINK.services],
      },
    },
    {
      id: 'cyber',
      weight: 2,
      keywords: ['cyber*', 'secur*', 'hack*', 'phishing', 'virus*', 'malware', 'ransomware', 'endpoint', 'defender', 'mfa', '2fa', 'identity', 'password*', 'breach*', 'scam*', 'threat*'],
      answer: {
        text: ['Our Cybersecurity services help protect your data, customers and reputation:'],
        list: ['Managed Cybersecurity Services', 'Security Assessment & Consulting', 'Microsoft 365 & Cloud Security', 'Identity & Access Management', 'Endpoint Protection', 'Security Monitoring & Incident Response'],
        after: 'If you think you have a security problem right now, message us on WhatsApp so we can respond as quickly as possible.',
        links: [serviceLink('Ask about security', 'Cybersecurity'), LINK.whatsapp],
      },
    },
    {
      id: 'm365',
      weight: 2.5,
      keywords: ['microsoft 365', 'microsoft', 'm365', 'office 365', 'o365', 'outlook', 'teams', 'sharepoint', 'onedrive', 'exchange', 'intune', 'entra', 'email setup', 'mailbox*', 'licens*', 'tenant'],
      answer: {
        text: ['Yes, Microsoft 365 is one of our core strengths. We can help with:'],
        list: ['Microsoft 365 management and day-to-day administration', 'Microsoft 365 automation', 'Microsoft 365 & cloud security', 'Identity & access management'],
        links: [serviceLink('Ask about Microsoft 365', 'Managed IT Services'), LINK.services],
      },
    },
    {
      id: 'managed',
      weight: 2,
      keywords: ['managed it', 'it support', 'support', 'helpdesk', 'help desk', 'troubleshoot*', 'network*', 'infrastructure', 'cloud', 'server*', 'printer*', 'backup*', 'computer*', 'laptop*', 'wifi', 'digital transformation', 'it consulting'],
      answer: {
        text: ['Our Managed IT Services keep your technology running so your team can stay productive:'],
        list: ['Managed IT Support', 'Microsoft 365 Management', 'Cloud Infrastructure & Administration', 'IT Helpdesk & Technical Support', 'Network & Infrastructure Management', 'IT Consulting & Digital Transformation'],
        links: [serviceLink('Ask about IT support', 'Managed IT Services'), LINK.services],
      },
    },
    {
      id: 'website',
      weight: 2,
      keywords: ['website*', 'web site', 'web design', 'web develop*', 'webpage', 'ecommerce', 'e commerce', 'online store', 'online shop', 'landing page*', 'redesign', 'web app*', 'portal*', 'seo'],
      answer: {
        text: ['Yes, we design and build professional websites:'],
        list: ['Business Websites', 'E-commerce Websites', 'Website Redesign & Optimisation', 'Landing Pages & Conversion Design', 'Web Applications & Customer Portals', 'Website Maintenance & Updates'],
        links: [serviceLink('Ask about a website', 'Website Development'), LINK.services],
      },
    },
    {
      id: 'mobile',
      weight: 2,
      keywords: ['mobile', 'app', 'apps', 'ios', 'android', 'iphone', 'ipad', 'cross platform', 'play store', 'app store'],
      answer: {
        text: ['Yes, we build mobile apps for iOS and Android:'],
        list: ['iOS App Development', 'Android App Development', 'Cross-Platform Mobile Apps', 'App UI/UX Design', 'Integration with Business Systems', 'App Maintenance & Updates'],
        links: [serviceLink('Ask about an app', 'Mobile App Development'), LINK.services],
      },
    },
    {
      id: 'programs',
      weight: 2,
      keywords: ['training', 'train', 'program*', 'course*', 'class', 'classes', 'learn*', 'career*', 'counsel*', 'job ready', 'job', 'jobs', 'student*', 'lesson*', 'teach*', 'mentor*'],
      answer: {
        text: ['We offer four training programs:'],
        list: ['AI Job-Ready Program', 'IT Career Counselling', 'IT Support Program', 'Microsoft AI Engineer Program'],
        after: 'For pricing, send us an enquiry and we’ll get back to you.',
        links: [LINK.programs, serviceLink('Enquire about training', 'Online Class')],
      },
    },
    {
      id: 'contact',
      weight: 2,
      keywords: ['contact*', 'linkedin', 'social*', 'email', 'phone', 'number', 'whatsapp', 'reach', 'message', 'talk to', 'speak', 'human', 'person', 'someone', 'call', 'ring'],
      answer: {
        text: ['You can reach Bhunex by:'],
        list: ['WhatsApp: +61 420 717 327', 'Email: ' + EMAIL, 'LinkedIn: Bhunex company page', 'The contact form on this page'],
        after: 'We usually reply quickly.',
        links: [LINK.whatsapp, LINK.email, LINK.linkedin, LINK.contactForm],
      },
    },
    {
      id: 'hours',
      weight: 2,
      keywords: ['hour', 'hours', 'available', 'availability', 'open', 'opening', 'when', 'weekend*', 'saturday', 'sunday', 'today', 'tonight', 'evening*', 'after hours'],
      answer: {
        text: ['Our availability:'],
        list: ['Monday – Friday: after 4 PM', 'Weekends: anytime'],
        after: 'You can send a WhatsApp message at any time and we’ll get back to you.',
        links: [LINK.whatsapp, LINK.book],
      },
    },
    {
      id: 'location',
      weight: 2,
      keywords: ['where', 'located', 'location', 'based', 'canberra', 'australia', 'act', 'address', 'office', 'remote*', 'onsite', 'on site', 'visit', 'come to', 'area', 'city'],
      answer: {
        text: ['Bhunex is based in Canberra, Australia.',
          'Get in touch to talk about how we can best support you, whether that’s remotely or in person.'],
        links: [LINK.contactForm, LINK.whatsapp],
      },
    },
    {
      id: 'founder',
      weight: 1.5,
      keywords: ['founder', 'who are you', 'who is', 'who runs', 'about', 'bhupendra', 'timilsena', 'owner', 'experience', 'background', 'qualif*', 'team', 'company', 'bhunex'],
      answer: {
        text: ['Bhunex was founded by Bhupendra Timilsena, Founder & Technology Consultant, who brings several years of hands-on experience in enterprise IT, technology operations and managed IT services.',
          'His background spans senior technology support in higher education and engineering managed IT for businesses across many industries, and he brings that enterprise discipline to every Bhunex client.'],
        links: [LINK.team, LINK.book],
      },
    },
    {
      id: 'services',
      weight: 1,
      keywords: ['service*', 'offer*', 'do you do', 'what do you', 'provide', 'solution*', 'help with', 'can you help', 'speciali*'],
      answer: {
        text: ['Bhunex offers six main services:'],
        list: ['Artificial Intelligence', 'Business Automation', 'Cybersecurity', 'Managed IT Services', 'Website Development', 'Mobile App Development'],
        after: 'Ask me about any of them, or see the details in the Services section.',
        links: [LINK.services, LINK.book],
      },
    },
    {
      id: 'thanks',
      weight: 1,
      keywords: ['thank*', 'cheers', 'great', 'awesome', 'perfect', 'ok', 'okay'],
      answer: { text: ['You’re welcome! Is there anything else I can help you with?'] },
    },
    {
      id: 'greeting',
      weight: 0.5,
      keywords: ['hi', 'hello', 'hey', 'hiya', 'good morning', 'good afternoon', 'good evening', 'gday', 'g day', 'namaste'],
      answer: { text: ['Hello! What would you like to know about Bhunex? You can ask about our services, pricing, booking or training.'] },
    },
  ];

  const QUICK_QUESTIONS = [
    'What services do you offer?',
    'How much does it cost?',
    'How do I book a consultation?',
    'Where are you based?',
    'What training programs do you have?',
  ];

  const WELCOME = {
    text: ['Hi! I’m Bhunex AI. I can answer common questions about our services, pricing, booking and training.',
      'What would you like to know?'],
  };

  // ===== Matching =====
  const normalise = (s) => ' ' + s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9+]+/g, ' ').trim() + ' ';

  const keywordHits = (text, kw) => {
    if (kw.endsWith('*')) {
      const stem = kw.slice(0, -1);
      return text.split(' ').some((word) => word.length && word.startsWith(stem));
    }
    return text.includes(' ' + kw + ' ');
  };

  const findAnswer = (question) => {
    const text = normalise(question);
    let best = null;
    let bestScore = 0;
    FAQS.forEach((faq) => {
      const hits = faq.keywords.filter((kw) => keywordHits(text, kw)).length;
      const score = hits * faq.weight;
      if (score > bestScore) { best = faq; bestScore = score; }
    });
    return best;
  };

  const fallbackAnswer = (question) => ({
    text: ['Sorry, I don’t have an answer for that one yet.',
      'Message us on WhatsApp and we’ll reply personally, or try one of the questions below.'],
    links: [
      { label: 'Ask on WhatsApp', href: waLink('Hello Bhunex AI, I have a question: ' + question), external: true },
      LINK.contactForm,
    ],
    showQuick: true,
  });

  // ===== Interface =====
  const chatIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>';
  const sendIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5L4 12z"/></svg>';

  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'chat-launcher';
  launcher.setAttribute('aria-label', 'Open Bhunex AI chat');
  launcher.setAttribute('aria-haspopup', 'dialog');
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-controls', 'chat-panel');
  launcher.innerHTML = chatIcon;

  const panel = document.createElement('section');
  panel.className = 'chat-panel';
  panel.id = 'chat-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'chat-title');
  panel.hidden = true;
  panel.innerHTML = `
    <header class="chat-head">
      <span class="ai-avatar" aria-hidden="true">B</span>
      <div>
        <strong id="chat-title">Bhunex AI</strong>
        <span class="chat-sub">Quick answers to common questions</span>
      </div>
      <button type="button" class="chat-close" aria-label="Close chat">&times;</button>
    </header>
    <div class="chat-log" role="log" aria-live="polite" aria-relevant="additions"></div>
    <div class="chat-chips" aria-label="Suggested questions"></div>
    <form class="chat-form" autocomplete="off">
      <label for="chat-input" class="visually-hidden">Type your question</label>
      <input id="chat-input" type="text" maxlength="200" placeholder="Type your question…" required>
      <button type="submit" aria-label="Send question">${sendIcon}</button>
    </form>
    <p class="chat-note">Automated answers. For anything else, <a href="${waLink('Hello Bhunex AI, I have a question.')}" target="_blank" rel="noopener">message us on WhatsApp</a>.</p>
  `;

  document.body.append(launcher, panel);

  const log = panel.querySelector('.chat-log');
  const chips = panel.querySelector('.chat-chips');
  const form = panel.querySelector('.chat-form');
  const input = panel.querySelector('#chat-input');
  const closeBtn = panel.querySelector('.chat-close');
  const greet = document.getElementById('ai-greet');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let started = false;
  let busy = false;

  const scrollToEnd = () => { log.scrollTop = log.scrollHeight; };

  const addUser = (text) => {
    const msg = document.createElement('div');
    msg.className = 'chat-msg user';
    msg.textContent = text;
    log.appendChild(msg);
    scrollToEnd();
  };

  const buildLink = (link) => {
    const a = document.createElement('a');
    let href = link.href;
    // On pages without the target section (e.g. the team page), send the visitor to the homepage section instead
    if (href.startsWith('#') && !document.getElementById(href.slice(1))) {
      href = './' + (link.service ? '?service=' + encodeURIComponent(link.service) : '') + href;
    }
    a.href = href;
    a.textContent = link.label;
    if (link.external) { a.target = '_blank'; a.rel = 'noopener'; }
    if (link.service) a.dataset.service = link.service;
    return a;
  };

  const addBot = (answer) => {
    const msg = document.createElement('div');
    msg.className = 'chat-msg bot';
    (answer.text || []).forEach((t) => {
      const p = document.createElement('p');
      p.textContent = t;
      msg.appendChild(p);
    });
    if (answer.list) {
      const ul = document.createElement('ul');
      answer.list.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
      });
      msg.appendChild(ul);
    }
    if (answer.after) {
      const p = document.createElement('p');
      p.textContent = answer.after;
      msg.appendChild(p);
    }
    if (answer.links && answer.links.length) {
      const row = document.createElement('div');
      row.className = 'chat-links';
      answer.links.forEach((l) => row.appendChild(buildLink(l)));
      msg.appendChild(row);
    }
    log.appendChild(msg);
    scrollToEnd();
  };

  const showChips = (show) => {
    chips.hidden = !show;
  };

  QUICK_QUESTIONS.forEach((q) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chat-chip';
    b.textContent = q;
    b.addEventListener('click', () => ask(q));
    chips.appendChild(b);
  });

  const reply = (answer) => {
    if (reduceMotion) { addBot(answer); busy = false; return; }
    const typing = document.createElement('div');
    typing.className = 'chat-msg bot chat-typing';
    typing.setAttribute('aria-label', 'Bhunex AI is typing');
    typing.innerHTML = '<span></span><span></span><span></span>';
    log.appendChild(typing);
    scrollToEnd();
    setTimeout(() => {
      typing.remove();
      addBot(answer);
      busy = false;
    }, 450);
  };

  function ask(question) {
    const q = question.trim();
    if (!q || busy) return;
    busy = true;
    addUser(q);
    showChips(false);
    const faq = findAnswer(q);
    const answer = faq ? faq.answer : fallbackAnswer(q);
    reply(answer);
    if (!faq) setTimeout(() => showChips(true), reduceMotion ? 0 : 460);
  }

  const openChat = () => {
    panel.hidden = false;
    launcher.hidden = true;
    launcher.setAttribute('aria-expanded', 'true');
    if (greet) greet.hidden = true;
    if (!started) {
      started = true;
      addBot(WELCOME);
      showChips(true);
    }
    input.focus();
  };

  const closeChat = () => {
    panel.hidden = true;
    launcher.hidden = false;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  };

  launcher.addEventListener('click', openChat);
  closeBtn.addEventListener('click', closeChat);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) closeChat();
  });
  // Any element with data-open-chat (e.g. the greeting's "Ask a question" button) opens the chat
  document.querySelectorAll('[data-open-chat]').forEach((el) => el.addEventListener('click', openChat));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value;
    input.value = '';
    ask(q);
  });

  // Links inside answers: pre-select the enquiry form, and close the chat on small screens so the section is visible
  log.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (!href.startsWith('#')) return;
    const select = document.getElementById('service');
    if (a.dataset.service && select) select.value = a.dataset.service;
    if (window.innerWidth <= 720) closeChat();
  });
})();
