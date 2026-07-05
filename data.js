const PORTFOLIO_DATA = {
  roles: ['Full Stack Developer', 'Spring Boot Expert', 'React Developer', 'Problem Solver'],
  
  skills: [
    {
      category: 'Backend',
      icon: 'fa-solid fa-server',
      items: [
        { name: 'Java', level: 95 },
        { name: 'Spring Boot', level: 92 },
        { name: 'REST APIs', level: 90 },
        { name: 'MySQL', level: 88 }
      ]
    },
    {
      category: 'Frontend',
      icon: 'fa-solid fa-code',
      items: [
        { name: 'React', level: 87 },
        { name: 'JavaScript', level: 89 },
        { name: 'CSS & HTML', level: 91 },
        { name: 'Next.js', level: 85 }
      ]
    },
    {
      category: 'DevOps & Tools',
      icon: 'fa-solid fa-tools',
      items: [
        { name: 'Docker', level: 80 },
        { name: 'Git & GitHub', level: 94 },
        { name: 'Linux', level: 82 },
        { name: 'Postman', level: 90 }
      ]
    }
  ],

  projects: [
    {
      title: 'PIRU STORE',
      desc: 'A responsive and interactive frontend web application built with HTML, CSS, and JavaScript. It integrates Store APIs, uses Local Storage for data persistence, and delivers a fast, user-friendly experience across all devices.',
      tags: ['HTML', 'CSS', 'JavaScript', 'Store API', 'Responsive UI'],
      image: 'PIRU_STORE2.png',
      github: 'https://github.com/Pavanone1/ecommerce-frontend.git',
      demo: 'https://pavanone1.github.io/ecommerce-frontend/'
    },
    {
      title: 'Task Management Dashboard',
      desc: 'React + Redux dashboard with drag-and-drop UI, real-time updates, and team collaboration features.',
      tags: ['React', 'Redux', 'Node.js', 'WebSocket'],
      image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=200&fit=crop',
      github: 'https://github.com',
      demo: 'https://demo.com'
    },
    {
      title: 'AI Chat Application',
      desc: 'Real-time chat application with AI-powered responses, user authentication, and message persistence.',
      tags: ['Node.js', 'React', 'MongoDB', 'Socket.io'],
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=200&fit=crop',
      github: 'https://github.com',
      demo: 'https://demo.com'
    },
  ]
 
};