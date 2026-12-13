import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { contactConfig } from '../environments/environment';

interface Project {
  number: string;
  name: string;
  category: string;
  summary: string;
  result: string;
  stack: string[];
  symbol: string;
}

interface ContactRequest {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  website: string;
  consent: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  menuOpen = false;
  darkMode = true;
  sending = false;
  formStatus: 'idle' | 'success' | 'saved' | 'offline' | 'error' = 'idle';
  formMessage = '';

  contact: ContactRequest = {
    name: '', email: '', phone: '', subject: '', message: '', website: '', consent: false
  };

  readonly projects: Project[] = [
    { number: '01', name: 'HP Dune', category: 'Embedded web services', summary: 'Embedded web experiences for HP printer interfaces, designed for clarity and reliable use.', result: 'Built and maintained Angular UI features, validations, localization, defect fixes, and test improvements.', stack: ['Angular', 'TypeScript', 'SCSS', 'REST API', 'Karma / Jasmine'], symbol: 'HP' },
    { number: '02', name: 'Epicor BisTrack', category: 'Enterprise resource planning', summary: 'Operational dashboards that make ERP reports easier for enterprise teams to use.', result: 'Angular dashboards reduced report time by 40%.', stack: ['Angular 12+', 'RxJS', 'NgRx', 'Azure', 'REST API'], symbol: 'EB' },
    { number: '03', name: 'The Murgiwala', category: 'Retail & inventory', summary: 'A retail inventory workflow built to keep stock information in sync.', result: 'Automated inventory synchronization using React, PHP, and MySQL.', stack: ['React', 'PHP', 'MySQL', 'Google Location'], symbol: 'TM' },
    { number: '04', name: 'Direct-Buy', category: 'E-commerce SaaS', summary: 'A customizable platform helping local retailers take their business online.', result: 'Contributed across front-end features, debugging, and application delivery.', stack: ['React', 'TypeScript', 'JavaScript', 'PHP', 'MySQL'], symbol: 'DB' },
    { number: '05', name: 'Dhaaji LMS', category: 'E-learning', summary: 'An Angular learning platform with secure course tracking for a growing learner community.', result: 'Created an LMS supporting 3K+ users.', stack: ['Angular', 'TypeScript', 'PHP', 'MySQL'], symbol: 'DL' },
    { number: '06', name: 'BESCOM IPGRS', category: 'Public grievance system', summary: 'A public grievance redressal system for electricity consumers, available around the clock.', result: 'Contributed to a multi-point system for registering and resolving consumer grievances.', stack: ['Angular', 'Bootstrap', 'PHP', 'MySQL', 'Java'], symbol: 'BI' }
  ];

  readonly skillGroups = [
    { title: 'Frontend', items: ['Angular', 'TypeScript', 'JavaScript', 'React', 'HTML5', 'SCSS / CSS3', 'Bootstrap'] },
    { title: 'Architecture', items: ['RxJS', 'NgRx', 'Reusable UI', 'Responsive design', 'Performance tuning'] },
    { title: 'API & data', items: ['REST APIs', 'JWT / OAuth', 'API integration', 'MySQL', 'MongoDB', 'JSON / HTTP'] },
    { title: 'Tools & delivery', items: ['Git', 'Jira', 'Karma / Jasmine', 'Selenium', 'Azure', 'AWS', 'Agile / Scrum'] }
  ];

  readonly experience = [
    { role: 'Lead Engineer', company: 'Ascendion Engineering', dates: 'May 2026 — Oct 2026', place: 'Bengaluru · Hybrid', summary: 'Delivered Angular and TypeScript features for HP Embedded Web Services. Investigated defects across REST APIs and printer environments, improved tests, and contributed to AI assisted UI automation workflows.' },
    { role: 'Senior Software Engineer', company: 'Sonata Software', dates: 'Jul 2022 — Nov 2025', place: 'Bengaluru · Hybrid', summary: 'Built scalable Angular interfaces for enterprise ERP systems, integrated secure APIs, and improved page and API performance in cross-functional Agile teams.' },
    { role: 'Senior Software Engineer', company: 'ARSC Networks', dates: 'Nov 2019 — Jul 2022', place: 'Bengaluru · Remote', summary: 'Created Angular dashboards and third-party API integrations, optimized caching, and mentored teammates on RxJS and asynchronous patterns.' },
    { role: 'Software Engineer', company: 'Runtime Error Solutions', dates: 'Aug 2017 — Jun 2019', place: 'Bengaluru · On-site', summary: 'Developed responsive Angular applications, integrated REST APIs, and improved SQL query and error-handling performance.' }
  ];

  toggleTheme(): void { this.darkMode = !this.darkMode; }
  closeMenu(): void { this.menuOpen = false; }

  async submitContact(form: NgForm): Promise<void> {
    if (!form.valid || this.sending) return;
    if (this.contact.website.trim()) {
      this.formStatus = 'success';
      this.formMessage = 'Thanks for reaching out. Your message is on its way.';
      form.resetForm({ name: '', email: '', phone: '', subject: '', message: '', website: '', consent: false });
      return;
    }
    if (!contactConfig.enabled || !contactConfig.functionUrl || !contactConfig.anonKey) {
      this.formStatus = 'offline';
      this.formMessage = 'The form is being connected. Please email me directly for now.';
      return;
    }

    this.sending = true;
    this.formStatus = 'idle';
    this.formMessage = '';
    try {
      const response = await fetch(contactConfig.functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: contactConfig.anonKey,
          Authorization: `Bearer ${contactConfig.anonKey}`
        },
        body: JSON.stringify({
          name: this.contact.name.trim(),
          email: this.contact.email.trim(),
          phone: this.contact.phone.trim() || null,
          subject: this.contact.subject.trim(),
          message: this.contact.message.trim(),
          website: this.contact.website,
          consent: this.contact.consent
        })
      });
      const result = await response.json() as { ok?: boolean; notifications?: { email?: boolean; sms?: boolean }; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || 'Message could not be sent.');
      const emailSent = result.notifications?.email === true;
      const smsSent = result.notifications?.sms === true;
      this.formStatus = emailSent && smsSent ? 'success' : 'saved';
      this.formMessage = emailSent && smsSent
        ? 'Thanks for reaching out. Your message is saved and I have been notified by email and text.'
        : emailSent
          ? 'Your message is saved and I have an email alert. The text alert could not be sent.'
          : smsSent
            ? 'Your message is saved and I have a text alert. The email alert could not be sent.'
            : 'Your message is saved, but my email and text alerts are not connected yet. Please email me directly.';
      form.resetForm({ name: '', email: '', phone: '', subject: '', message: '', website: '', consent: false });
    } catch {
      this.formStatus = 'error';
      this.formMessage = 'I could not send that message right now. Please try again or email me directly.';
    } finally {
      this.sending = false;
    }
  }
}

