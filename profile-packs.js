(function initializeProfilePacks(root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.PrompticonProfilePacks = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const PROFILE_ORDER = ['general', 'developer', 'writing', 'student', 'support', 'recruiter', 'sales', 'codereview', 'interview', 'language', 'email', 'quiz'];

  const DEFAULT_PROFILES = {
    general: {
      icon: '🌐', name: 'General',
      quickReplies: [
        { emoji: '👍', label: 'Yes', text: 'Yes' }, { emoji: '👎', label: 'No', text: 'No' },
        { emoji: '➡️', label: 'Continue', text: 'Continue' }, { emoji: '📝', label: 'More detail', text: 'Can you go into more detail?' },
        { emoji: '✂️', label: 'Shorter', text: 'Can you make that shorter?' }, { emoji: '🙏', label: 'Thanks', text: "Thanks, that's exactly what I needed." }
      ]
    },
    developer: {
      icon: '💻', name: 'Developer',
      quickReplies: [
        { emoji: '🐛', label: 'Debug', text: 'Can you help me debug this error and identify the root cause?' },
        { emoji: '⚡', label: 'Optimize', text: 'Can you optimize this code for better performance and efficiency?' },
        { emoji: '🧪', label: 'Add Tests', text: 'Write comprehensive unit tests with edge cases for this code.' },
        { emoji: '📖', label: 'Explain', text: 'Explain how this code works step-by-step.' },
        { emoji: '♻️', label: 'Refactor', text: 'Refactor this code following clean code and SOLID principles.' },
        { emoji: '📝', label: 'Docs', text: 'Add clear documentation and type annotations for this function/class.' }
      ]
    },
    writing: {
      icon: '✍️', name: 'Writer',
      quickReplies: [
        { emoji: '✨', label: 'Polish', text: 'Proofread and polish this text for clarity, tone, and grammar.' },
        { emoji: '👔', label: 'Professional', text: 'Rewrite this in a professional, executive corporate tone.' },
        { emoji: '✂️', label: 'Concise', text: 'Make this shorter and more concise while keeping all key points.' },
        { emoji: '💡', label: 'Expand', text: 'Elaborate and go into greater detail with concrete examples.' },
        { emoji: '🎯', label: 'Persuasive', text: 'Make this more compelling, engaging, and persuasive.' },
        { emoji: '🔤', label: 'ELI5', text: "Explain this in simple terms like I'm 5 years old." }
      ]
    },
    student: {
      icon: '🎓', name: 'Student',
      quickReplies: [
        { emoji: '🧠', label: 'Teach me', text: 'Teach me this concept step-by-step, starting with the fundamentals.' },
        { emoji: '❓', label: 'Quiz me', text: 'Quiz me on this topic one question at a time and wait for my answer.' },
        { emoji: '🗂️', label: 'Flashcards', text: 'Create concise flashcards from this material with question-and-answer pairs.' },
        { emoji: '📅', label: 'Study plan', text: 'Create a practical study plan for this topic with clear milestones.' },
        { emoji: '🔎', label: 'Examples', text: 'Give me concrete examples that make this easier to understand.' },
        { emoji: '📚', label: 'Sources', text: 'Suggest reliable sources I can use to learn more about this.' }
      ]
    },
    support: {
      icon: '🎧', name: 'Support Team',
      quickReplies: [
        { emoji: '👋', label: 'Acknowledge', text: 'Thanks for reaching out. I understand how disruptive this can be.' },
        { emoji: '🔍', label: 'Clarify', text: 'Could you share the exact steps, expected result, and what happened instead?' },
        { emoji: '🛠️', label: 'Troubleshoot', text: 'Please try these steps and let me know which result you get.' },
        { emoji: '📌', label: 'Escalate', text: 'I am escalating this to the appropriate team and will keep you updated.' },
        { emoji: '⏱️', label: 'Follow up', text: 'I wanted to follow up and check whether this is now resolved.' },
        { emoji: '✅', label: 'Resolved', text: 'I am glad this is resolved. Please let us know if anything else comes up.' }
      ]
    },
    recruiter: {
      icon: '🤝', name: 'Recruiter',
      quickReplies: [
        { emoji: '📋', label: 'Screening', text: 'Draft a concise screening question set for this role.' },
        { emoji: '🧑‍💼', label: 'Interview', text: 'Create structured interview questions and a scorecard for this candidate.' },
        { emoji: '📝', label: 'Summary', text: 'Summarize this candidate profile against the role requirements.' },
        { emoji: '✉️', label: 'Outreach', text: 'Write a personalized, professional candidate outreach message.' },
        { emoji: '🔁', label: 'Follow up', text: 'Write a concise follow-up message that is respectful of the candidate’s time.' },
        { emoji: '📆', label: 'Schedule', text: 'Write a clear interview scheduling message with next steps.' }
      ]
    },
    sales: {
      icon: '📈', name: 'Sales',
      quickReplies: [
        { emoji: '🧭', label: 'Discovery', text: 'Suggest thoughtful discovery questions for this prospect.' },
        { emoji: '💎', label: 'Value', text: 'Explain the most relevant value proposition for this prospect.' },
        { emoji: '🛡️', label: 'Objections', text: 'Help me respond to this objection with empathy and evidence.' },
        { emoji: '📄', label: 'Proposal', text: 'Draft a concise proposal outline tailored to this prospect.' },
        { emoji: '🔁', label: 'Follow up', text: 'Write a helpful follow-up that moves this conversation forward.' },
        { emoji: '➡️', label: 'Next step', text: 'Suggest a clear, low-friction next step for this deal.' }
      ]
    },
    codereview: {
      icon: '🔍', name: 'Code Review',
      quickReplies: [
        { emoji: '🐛', label: 'Bugs', text: 'Review this code for bugs, edge cases, and potential runtime errors.' },
        { emoji: '🔒', label: 'Security', text: 'Review this code for security issues such as injection, unsafe input handling, and secret exposure.' },
        { emoji: '⚡', label: 'Performance', text: 'Review this code for performance problems and suggest measurable improvements.' },
        { emoji: '🧹', label: 'Clean code', text: 'Review this code for readability, naming, and structure. Suggest concrete refactors.' },
        { emoji: '🧪', label: 'Tests', text: 'Suggest unit tests that cover the happy path, edge cases, and failure modes of this code.' },
        { emoji: '✅', label: 'Summary', text: 'Summarize this review as a prioritized list of must-fix, should-fix, and nice-to-have changes.' }
      ]
    },
    interview: {
      icon: '🎤', name: 'Interview Prep',
      quickReplies: [
        { emoji: '📋', label: 'Questions', text: 'Generate the most likely interview questions for this role, from warm-up to deep-dive.' },
        { emoji: '🧠', label: 'Quiz me', text: 'Quiz me on the core concepts for this interview, one question at a time, and grade my answers.' },
        { emoji: '🗣️', label: 'STAR story', text: 'Help me turn this experience into a concise STAR story with a measurable outcome.' },
        { emoji: '💻', label: 'System design', text: 'Walk me through a system design answer for this prompt, including trade-offs.' },
        { emoji: '🤝', label: 'Behavioral', text: 'Coach me on answering this behavioral question with a clear, honest structure.' },
        { emoji: '❓', label: 'Ask them', text: 'Suggest thoughtful questions I can ask the interviewer about the team and role.' }
      ]
    },
    language: {
      icon: '🌍', name: 'Language Learning',
      quickReplies: [
        { emoji: '🔤', label: 'Translate', text: 'Translate {{selection}} and explain the grammar and word choices.' },
        { emoji: '🗣️', label: 'Converse', text: 'Have a simple conversation with me in {{language}} at my level, and correct my mistakes gently.' },
        { emoji: '🧠', label: 'Vocabulary', text: 'Teach me 10 useful everyday words in {{language}} with example sentences.' },
        { emoji: '✍️', label: 'Correct', text: 'Correct my writing in {{language}}, explain each mistake, and show a natural rewrite.' },
        { emoji: '🎧', label: 'Dialogue', text: 'Write a short dialogue in {{language}} I can read aloud, with a vocabulary list.' },
        { emoji: '📅', label: 'Study plan', text: 'Create a 30-day study plan for {{language}} with daily 20-minute tasks.' }
      ]
    },
    email: {
      icon: '📧', name: 'Email',
      quickReplies: [
        { emoji: '✍️', label: 'Draft', text: 'Draft a clear, friendly email about this topic with a specific call to action.' },
        { emoji: '✂️', label: 'Shorten', text: 'Make this email shorter and easier to scan while keeping the key request.' },
        { emoji: '👔', label: 'Formal', text: 'Rewrite this email in a professional, executive-ready tone.' },
        { emoji: '🔁', label: 'Follow up', text: 'Write a polite follow-up email that nudges for a reply without pressure.' },
        { emoji: '🙏', label: 'Decline', text: 'Write a gracious email declining this request while keeping the relationship warm.' },
        { emoji: '📌', label: 'Subject lines', text: 'Suggest five concise subject lines for this email, ranked by likely open rate.' }
      ]
    },
    quiz: {
      icon: '🔤', name: 'Quiz',
      quickReplies: [
        { emoji: '🇦', label: 'A', text: 'A' }, { emoji: '🇧', label: 'B', text: 'B' },
        { emoji: '🇨', label: 'C', text: 'C' }, { emoji: '🇩', label: 'D', text: 'D' },
        { emoji: '🇪', label: 'E', text: 'E' }
      ]
    }
  };

  function moveReply(quickReplies, fromIndex, toIndex) {
    if (!Array.isArray(quickReplies)) return null;
    const from = Number(fromIndex);
    const to = Number(toIndex);
    if (!Number.isInteger(from) || !Number.isInteger(to)) return null;
    if (from < 0 || from >= quickReplies.length || to < 0 || to >= quickReplies.length) return null;
    const next = quickReplies.slice();
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
  }

  return { PROFILE_ORDER, DEFAULT_PROFILES, moveReply };
});
