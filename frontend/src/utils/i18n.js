// src/utils/i18n.js

// 翻译数据
const translations = {
  'zh-CN': {
        auth: {
    console: {
      loginAttempt: '尝试登录，用户名:',
      loginResponse: '登录响应:',
      loginError: '登录错误:',
      fetchProfileWithToken: '获取用户资料，使用token:',
      profileResponse: '用户资料响应:',
      fetchProfileError: '获取用户资料错误:',
      updateProfileError: '更新用户资料错误:',
      changePasswordError: '修改密码错误:',
      uploadAvatarError: '上传头像错误:',
      registerSuccess: '注册成功:',
      registerError: '注册错误:'
    },
    errors: {
      loginFailed: '登录失败，请检查用户名和密码',
      updateProfileFailed: '更新用户资料失败',
      changePasswordFailed: '修改密码失败',
      uploadAvatarFailed: '上传头像失败',
      registerFailed: '注册失败'
    }
  },
      register: {
    title: '隧道缺陷分析系统 - 注册',
    username: '用户名',
    usernamePlaceholder: '请输入用户名',
    email: '电子邮箱',
    emailPlaceholder: '请输入电子邮箱',
    fullName: '姓名',
    fullNamePlaceholder: '请输入姓名',
    password: '密码',
    passwordPlaceholder: '请输入密码',
    confirmPassword: '确认密码',
    confirmPasswordPlaceholder: '请再次输入密码',
    registerButton: '注册',
    haveAccount: '已有账号？',
    backToLogin: '返回登录',
    validation: {
      usernameRequired: '请输入用户名',
      usernameLength: '用户名长度为3到20个字符',
      emailRequired: '请输入电子邮箱',
      emailFormat: '请输入有效的电子邮箱地址',
      fullNameRequired: '请输入姓名',
      passwordRequired: '请输入密码',
      passwordLength: '密码长度最少为6个字符',
      confirmPasswordRequired: '请再次输入密码',
      passwordMismatch: '两次输入密码不一致'
    },
    messages: {
      registerSuccess: '注册成功，请登录'
    },
    console: {
      registerError: '注册错误:'
    }},
          login: {
      systemTitle: '隧道缺陷分析系统',
      username: '用户名',
      usernamePlaceholder: '请输入用户名',
      password: '密码',
      passwordPlaceholder: '请输入密码',
      rememberMe: '记住我',
      forgotPassword: '忘记密码？',
      loginButton: '登录',
      loggingIn: '登录中...',
      noAccount: '还没有账号？',
      registerNow: '立即注册',

      validation: {
        usernameRequired: '请输入用户名',
        usernameLength: '用户名长度为3到20个字符',
        passwordRequired: '请输入密码',
        passwordLength: '密码长度最少为6个字符'
      },
      console: {
        loginPrepare: '准备登录...',
        loginSuccess: '登录成功，跳转到仪表盘',
        loginFailed: '登录失败:'
      }
    },
    navbar: {
      appTitle: '隧道缺陷分析系统',
      dashboard: '控制台',
      analysis: '图片分析',
      history: '历史记录',
      profile: '个人资料',
      logout: '退出登录',
      logoutConfirm: '确定要退出登录吗?',
      logoutSuccess: '已成功退出登录'
    },
    common: {
      user: '用户',
      tip: '提示',
      confirm: '确定',
      cancel: '取消',
        error: "错误",
      retry: "重试",
          refresh: "刷新",
  loading: "加载中..."
    },
    language: {
      chinese: '中文',
      english: 'English'
    },
      dashboard: {
      title: "控制台",
      quickActions: "快速操作",
      recentAnalysis: "最近分析",
      viewAll: "查看全部",
      noRecentRecords: "暂无最近分析记录",
      startAnalysis: "立即分析",
      noContent: "暂无内容",
      unknownTime: "未知时间",
      actions: {
        imageAnalysis: "图片分析",
        history: "历史记录",
        profile: "个人信息"
      },
      stats: {
        totalAnalysis: "总分析次数",
        todayAnalysis: "今日分析",
        weekAnalysis: "本周分析",
        mostFrequentDefect: "最频繁缺陷类型",
        noData: "暂无数据",
        occurrences: "出现{count}次"
      },
      table: {
        id: "ID",
        image: "图片",
        analysisResult: "分析结果",
        createdAt: "创建时间"
      },
      errors: {
        noToken: "未找到认证令牌",
        authFailed: "认证失败，请重新登录",
        loadFailed: "加载数据失败，请检查网络连接"
      }
    },

    analysis: {
        messages: {
            invalidImage: "请选择有效的图片文件 (如 PNG, JPG, GIF, WEBP)",
            invalidDraggedFile: "请拖入有效的图片文件",
            selectImage: "请先选择一张图片进行分析",
            noResultToCopy: "当前没有分析结果可复制。",
            copySuccess: "原始 Markdown 结果已复制到剪贴板",
            copyFailed: "复制失败，您的浏览器可能不支持或权限不足。",
            noResultToExport: "当前没有分析结果可导出。",
            exportSuccess: "Markdown 分析报告已开始下载"
        },
        notifications: {
            authExpired: {
                title: "认证过期",
                message: "请重新登录以加载您的个性化分析设置。"
            },
            settingsLoadFailed: {
                title: "设置加载失败",
                message: "无法加载个性化设置，将使用默认参数。"
            },
            loginRequired: {
                title: "需要登录",
                message: "请先登录后再使用分析功能。"
            },
            analysisComplete: {
                title: "分析完成",
                message: "隧道缺陷分析报告已生成。"
            },
            analysisFailed: {
                title: "分析出错",
                defaultMessage: "分析请求失败，请稍后重试或联系管理员。",
                authError: "认证失败或登录已过期，请重新登录。",
                prefix: "分析失败:",
                httpError: "分析失败 (错误码: %s)，请检查输入或稍后重试。",
                connectionError: "无法连接到分析服务，请检查您的网络连接。"
            }
        },
        loading: {
            uploading: "上传与预处理...",
            analyzing: "视觉模型分析...",
            retrieving: "RAG 系统检索...",
            generating: "生成报告...",
            completed: "完成"
        },
        results: {
            loading: {
                title: "正在分析中，请稍候..."
            },
            header: "分析结果报告 (Markdown 预览)",
            copyButton: "复制原文",
            copyTooltip: "复制原始Markdown文本",
            exportButton: "导出报告",
            exportTooltip: "将原始Markdown导出为.md文件",
            visionTitle: "视觉模型初步分析",
            ragTitle: "RAG 系统补充信息与分析",
            finalTitle: "综合评估结论与建议",
            processingTime: "分析耗时",
            seconds: "秒",
            empty: {
                description: "请先上传图片并开始分析",
                hint: "分析结果将在此处以 Markdown 格式显示"
            }
        },
        buttons: {
            analyze: "开始分析",
            analyzing: "分析中...",
            settings: "高级设置"
        },
        settings: {
            headerTitle: "高级分析参数",
            headerTooltip: "调整 AI 模型生成报告时的行为参数",
            temperature: {
                label: "生成温度 (Temperature)",
                tooltip: "控制结果随机性。值越高越随机/有创意，越低越确定/保守。 (范围: 0.0 - 2.0)"
            },
            minP: {
                label: "最小概率 (Min P)",
                tooltip: "从累积概率大于 P 的词汇中采样，避免生成极低概率内容。(范围: 0.0 - 1.0)"
            },
            maxTokens: {
                label: "最大生成长度 (Max Tokens)",
                tooltip: "限制生成分析报告的最大词元 (token) 数量。(范围: 256 - 4096)"
            },
            topK: {
                label: "Top K 采样",
                tooltip: "每一步仅从概率最高的 K 个词汇中进行采样。(范围: 1 - 40)"
            },
            instruction: {
                label: "分析指令 (Instruction Prompt)",
                tooltip: "给 AI 模型的系统级指示，用于指导其分析角度、报告风格等。",
                placeholder: "例如：请重点关注裂缝的宽度和长度发展趋势，并评估其潜在风险..."
            }
        },
        pageTitle: "隧道智能缺陷分析系统",
        pageDescription: "上传图像，获取由视觉模型与 RAG 增强生成的 Markdown 格式专业评估报告。",
        defaultInstruction: "你是一位土木工程领域的专家，拥有丰富的一线公路隧道维护和运营经验。请根据以下图片，对隧道缺陷进行专业评估，指出缺陷类型、特征、位置及严重程度，给出专业意见。",
        noContent: "无内容",
        markdownRenderError: "Markdown 渲染出错",
        upload: {
            headerTitle: "步骤 1: 上传缺陷图片",
            dragText: "拖拽图片至此 或",
            browseButton: "点击选择",
            formatHint: "支持 PNG, JPG, GIF, WEBP 等常见格式",
            previewAlt: "上传的图片预览",
            loading: "加载中...",
            loadError: "图片加载失败",
            removeTitle: "移除当前图片"
        },
    },
      history: {
  title: "历史分析记录",
  description: "查看和管理之前的隧道缺陷分析记录",
  recordsList: "历史记录列表",
  searchRecords: "搜索记录",
  noRecords: "暂无历史记录",
  noTags: "无标签",
  confirmDelete: "确定删除此记录吗？",
  stats: {
    totalRecords: "总分析记录",
    averageProcessingTime: "平均处理时间",
    lastProcessingTime: "最近分析时间",
    all: "全部",
    efficiency: "效率",
    time: "时间",
    seconds: "秒"
  },
  table: {
    id: "ID",
    image: "图片",
    analysisResult: "分析结果",
    createdAt: "创建时间",
    tags: "标签",
    actions: "操作"
  },
  actions: {
    details: "详情",
    delete: "删除",
    deleteRecord: "删除记录",
    exportReport: "导出报告"
  },
  detailDialog: {
    title: "分析详情",
    id: "ID",
    createdAt: "创建时间",
    processingTime: "处理时间",
    tags: "标签",
    default: "默认",
    tabs: {
      finalResult: "最终结果",
      visionResult: "视觉分析结果",
      ragResult: "RAG系统结果",
      analysisSettings: "分析设置"
    },
    settings: {
      minProbability: "最小概率阈值",
      maxTokens: "最大生成长度",
      topK: "检索文档数量",
      instruction: "分析指令"
    }
  },
  errors: {
    pleaseLogin: "请先登录",
    sessionExpired: "登录已过期，请重新登录",
    fetchFailed: "获取历史记录失败",
    detailFetchFailed: "获取记录详情失败",
    deleteFailed: "删除记录失败"
  },
  success: {
    recordDeleted: "记录已删除",
    reportExported: "报告已导出"
  },
  logs: {
    fetchFailed: "获取历史记录失败:",
    statsFetchFailed: "获取统计信息失败:",
    detailFetchFailed: "获取记录详情失败:",
    deleteFailed: "删除记录失败:"
  }
},
              profile: {
      title: '个人信息',
      description: '查看和管理您的账户信息',
      avatar: {
        change: '更换头像'
      },
      info: {
        userId: '用户ID',
        username: '唯一用户名',
        email: '注册邮箱'
      },
      tabs: {
        basicInfo: '基本信息',
        changePassword: '修改密码'
      },
      sections: {
        personalInfo: {
          title: '个人资料',
          description: '更新您的个人信息'
        },
        password: {
          title: '密码管理',
          description: '请定期更新您的密码以保护账户安全'
        }
      },
      form: {
        username: '唯一用户名',
        usernameHint: '用户名不可修改',
        email: '电子邮箱',
        emailHint: '修改邮箱请联系管理员',
        nickname: '昵称',
        nicknamePlaceholder: '请输入您的昵称',
        currentPassword: '当前密码',
        currentPasswordPlaceholder: '请输入当前密码',
        newPassword: '新密码',
        newPasswordPlaceholder: '请输入新密码',
        passwordHint: '密码长度至少8个字符',
        confirmPassword: '确认新密码',
        confirmPasswordPlaceholder: '请再次输入新密码'
      },
      buttons: {
        save: '保存修改',
        changePassword: '修改密码'
      },
      validation: {
        required: '请输入{field}',
        minLength: '{field}长度不能少于{length}个字符',
        passwordMismatch: '两次输入的密码不一致'
      },
      messages: {
        getUserInfoFailed: '获取用户信息失败',
        updateSuccess: '个人信息更新成功',
        updateFailed: '更新失败: {status}',
        serverNoResponse: '服务器未响应请求',
        requestError: '请求错误: {message}',
        passwordChangeSuccess: '密码修改成功',
        passwordChangeFailed: '修改密码失败',
        selectImageFile: '请选择图片文件',
        imageSizeLimit: '图片大小不能超过2MB',
        avatarUploadSuccess: '头像上传成功',
        avatarUploadFailed: '头像上传失败'
      },
      console: {
        userInfoLoaded: '用户信息加载完成:',
        loadUserInfoFailed: '加载用户信息失败:',
        fetchProfileError: '获取用户资料错误:',
        updateUserInfoFailed: '更新用户信息失败:',
        errorResponse: '错误响应:',
        changePasswordFailed: '修改密码失败:',
        uploadAvatarStart: '开始上传头像...',
        uploadAvatarSuccess: '头像上传成功，结果:',
        uploadAvatarFailed: '上传头像失败:'
      }
    },
  },



  'en-US': {
        auth: {
    console: {
      loginAttempt: 'Attempting to login, username:',
      loginResponse: 'Login response:',
      loginError: 'Login error:',
      fetchProfileWithToken: 'Fetching user profile with token:',
      profileResponse: 'User profile response:',
      fetchProfileError: 'Error fetching user profile:',
      updateProfileError: 'Error updating user profile:',
      changePasswordError: 'Error changing password:',
      uploadAvatarError: 'Error uploading avatar:',
      registerSuccess: 'Registration successful:',
      registerError: 'Registration error:'
    },
    errors: {
      loginFailed: 'Login failed, please check your username and password',
      updateProfileFailed: 'Failed to update user profile',
      changePasswordFailed: 'Failed to change password',
      uploadAvatarFailed: 'Failed to upload avatar',
      registerFailed: 'Registration failed'
    }
  },
  register: {
    title: 'Tunnel Defect Analysis System - Register',
    username: 'Username',
    usernamePlaceholder: 'Enter your username',
    email: 'Email',
    emailPlaceholder: 'Enter your email',
    fullName: 'Full Name',
    fullNamePlaceholder: 'Enter your full name',
    password: 'Password',
    passwordPlaceholder: 'Enter your password',
    confirmPassword: 'Confirm Password',
    confirmPasswordPlaceholder: 'Confirm your password',
    registerButton: 'Register',
    haveAccount: 'Already have an account?',
    backToLogin: 'Back to Login',
    validation: {
      usernameRequired: 'Please enter a username',
      usernameLength: 'Username must be 3-20 characters',
      emailRequired: 'Please enter an email',
      emailFormat: 'Please enter a valid email address',
      fullNameRequired: 'Please enter your full name',
      passwordRequired: 'Please enter a password',
      passwordLength: 'Password must be at least 6 characters',
      confirmPasswordRequired: 'Please confirm your password',
      passwordMismatch: 'The two passwords do not match'
    },
    messages: {
      registerSuccess: 'Registration successful, please login'
    },
    console: {
      registerError: 'Registration error:'
    }
  },
      login: {
      systemTitle: 'Tunnel Defect Analysis System',
      username: 'Username',
      usernamePlaceholder: 'Enter your username',
      password: 'Password',
      passwordPlaceholder: 'Enter your password',
      rememberMe: 'Remember me',
      forgotPassword: 'Forgot password?',
      loginButton: 'Login',
      loggingIn: 'Logging in...',
      noAccount: 'Don\'t have an account?',
      registerNow: 'Register now',
      validation: {
        usernameRequired: 'Please enter a username',
        usernameLength: 'Username must be 3-20 characters',
        passwordRequired: 'Please enter a password',
        passwordLength: 'Password must be at least 6 characters'
      },
      console: {
        loginPrepare: 'Preparing to login...',
        loginSuccess: 'Login successful, redirecting to dashboard',
        loginFailed: 'Login failed:'
      }
    },
    navbar: {
      appTitle: 'Tunnel Defect Analysis System',
      dashboard: 'Dashboard',
      analysis: 'Image Analysis',
      history: 'History Records',
      profile: 'Profile',
      logout: 'Logout',
      logoutConfirm: 'Are you sure you want to logout?',
      logoutSuccess: 'Successfully logged out'
    },
    common: {
      user: 'User',
      tip: 'Tip',
      confirm: 'Confirm',
      cancel: 'Cancel',
          error: "Error",
  retry: "Retry",
          refresh: "Refresh",
  loading: "Loading..."
    },
    language: {
      chinese: '中文',
      english: 'English'
    },
      dashboard: {
  title: "Dashboard",
  quickActions: "Quick Actions",
  recentAnalysis: "Recent Analysis",
  viewAll: "View All",
  noRecentRecords: "No recent analysis records",
  startAnalysis: "Start Analysis",
  noContent: "No content",
  unknownTime: "Unknown time",
  actions: {
    imageAnalysis: "Image Analysis",
    history: "History Records",
    profile: "Profile"
  },
  stats: {
    totalAnalysis: "Total Analysis",
    todayAnalysis: "Today's Analysis",
    weekAnalysis: "This Week's Analysis",
    mostFrequentDefect: "Most Frequent Defect",
    noData: "No Data",
    occurrences: "Occurred {count} times"
  },
  table: {
    id: "ID",
    image: "Image",
    analysisResult: "Analysis Result",
    createdAt: "Created At"
  },
  errors: {
    noToken: "No authentication token found",
    authFailed: "Authentication failed, please login again",
    loadFailed: "Failed to load data, please check network connection"
  }
},
  analysis: {
    pageTitle: "Tunnel Defect Analysis System",
    pageDescription: "Upload images to obtain professional assessment reports in Markdown format, enhanced by vision models and RAG systems.",
    defaultInstruction: "You are an expert in civil engineering with extensive experience in highway tunnel maintenance and operations. Based on the following image, provide a professional assessment of tunnel defects, including defect type, characteristics, location, and severity, along with professional recommendations.",
    noContent: "No content",
    markdownRenderError: "Markdown rendering error",
    upload: {
      headerTitle: "Step 1: Upload Defect Image",
      dragText: "Drag image here or",
      browseButton: "browse files",
      formatHint: "Supports PNG, JPG, GIF, WEBP formats",
      previewAlt: "Uploaded image preview",
      loading: "Loading...",
      loadError: "Image load failed",
      removeTitle: "Remove current image"
    },
    buttons: {
      analyze: "Start Analysis",
      analyzing: "Analyzing...",
      settings: "Advanced Settings"
    },
    settings: {
      headerTitle: "Advanced Analysis Parameters",
      headerTooltip: "Adjust AI model behavior parameters for report generation",
      temperature: {
        label: "Generation Temperature",
        tooltip: "Controls result randomness. Higher values produce more creative outputs, lower values more conservative. (Range: 0.0 - 2.0)"
      },
      minP: {
        label: "Minimum Probability (Min P)",
        tooltip: "Samples from tokens with cumulative probability greater than P, avoiding low probability content. (Range: 0.0 - 1.0)"
      },
      maxTokens: {
        label: "Maximum Generation Length",
        tooltip: "Limits the maximum number of tokens in the generated analysis report. (Range: 256 - 4096)"
      },
      topK: {
        label: "Top K Sampling",
        tooltip: "Only samples from the top K most probable tokens at each step. (Range: 1 - 40)"
      },
      instruction: {
        label: "Analysis Instruction Prompt",
        tooltip: "System-level instructions for the AI model guiding the analysis approach and report style.",
        placeholder: "For example: Please focus on the width and length development trends of cracks, and assess their potential risks..."
      }
    },
    loading: {
      uploading: "Uploading & preprocessing...",
      analyzing: "Vision model analyzing...",
      retrieving: "RAG system retrieving...",
      generating: "Generating report...",
      completed: "Completed"
    },
    results: {
      loading: {
        title: "Analyzing, please wait..."
      },
      header: "Analysis Results Report (Markdown Preview)",
      copyButton: "Copy Raw Text",
      copyTooltip: "Copy original Markdown text",
      exportButton: "Export Report",
      exportTooltip: "Export original Markdown as .md file",
      visionTitle: "Vision Model Preliminary Analysis",
      ragTitle: "RAG System Supplementary Information",
      finalTitle: "Comprehensive Assessment & Recommendations",
      processingTime: "Processing Time",
      seconds: "seconds",
      empty: {
        description: "Upload an image and start analysis first",
        hint: "Analysis results will be displayed here in Markdown format"
      }
    },
    notifications: {
      authExpired: {
        title: "Authentication Expired",
        message: "Please log in again to load your personalized analysis settings."
      },
      settingsLoadFailed: {
        title: "Settings Load Failed",
        message: "Unable to load personalized settings, using default parameters."
      },
      loginRequired: {
        title: "Login Required",
        message: "Please log in before using the analysis feature."
      },
      analysisComplete: {
        title: "Analysis Complete",
        message: "Tunnel defect analysis report has been generated."
      },
      analysisFailed: {
        title: "Analysis Error",
        defaultMessage: "Analysis request failed, please try again later or contact administrator.",
        authError: "Authentication failed or login expired, please log in again.",
        prefix: "Analysis failed:",
        httpError: "Analysis failed (Error code: %s), please check input or try again later.",
        connectionError: "Unable to connect to analysis service, please check your network connection."
      }
    },
    messages: {
      invalidImage: "Please select a valid image file (PNG, JPG, GIF, WEBP)",
      invalidDraggedFile: "Please drag a valid image file",
      selectImage: "Please select an image for analysis first",
      noResultToCopy: "No analysis results available for copying.",
      copySuccess: "Raw Markdown results copied to clipboard",
      copyFailed: "Copy failed, your browser may not support this feature or lacks permission.",
      noResultToExport: "No analysis results available for export.",
      exportSuccess: "Markdown analysis report download started"
    },
    export: {
      title: "Tunnel Defect Analysis Results",
      visionSection: "[Vision Model Preliminary Analysis (Markdown)]",
      ragSection: "[RAG System Supplementary Information (Markdown)]",
      finalSection: "[Comprehensive Assessment Conclusion (Markdown)]",
      noContent: "(No content)",
      processingTime: "Processing time",
      seconds: "seconds",
      filename: "Tunnel-Defect-Analysis-Report",
      reportTitle: "Tunnel Defect Analysis Report",
      basicInfo: "Basic Information",
      analysisTime: "Analysis Time",
      imageFile: "Image File",
      visionSectionTitle: "Vision Model Preliminary Analysis",
      ragSectionTitle: "RAG System Supplementary Information & Analysis",
      finalSectionTitle: "Comprehensive Assessment & Recommendations",
      footer: "Report generated by Tunnel Defect Analysis System on"
    }
  },
      history: {
  title: "History Records",
  description: "View and manage previous tunnel defect analysis records",
  recordsList: "History Records List",
  searchRecords: "Search records",
  noRecords: "No history records",
  noTags: "No tags",
  confirmDelete: "Are you sure you want to delete this record?",
  stats: {
    totalRecords: "Total Records",
    averageProcessingTime: "Average Processing Time",
    lastProcessingTime: "Last Processing Time",
    all: "All",
    efficiency: "Efficiency",
    time: "Time",
    seconds: " seconds"
  },
  table: {
    id: "ID",
    image: "Image",
    analysisResult: "Analysis Result",
    createdAt: "Created At",
    tags: "Tags",
    actions: "Actions"
  },
  actions: {
    details: "Details",
    delete: "Delete",
    deleteRecord: "Delete Record",
    exportReport: "Export Report"
  },
  detailDialog: {
    title: "Analysis Details",
    id: "ID",
    createdAt: "Created At",
    processingTime: "Processing Time",
    tags: "Tags",
    default: "Default",
    tabs: {
      finalResult: "Final Result",
      visionResult: "Vision Analysis Result",
      ragResult: "RAG System Result",
      analysisSettings: "Analysis Settings"
    },
    settings: {
      minProbability: "Minimum Probability Threshold",
      maxTokens: "Maximum Generation Length",
      topK: "Retrieved Documents Count",
      instruction: "Analysis Instruction"
    }
  },
  errors: {
    pleaseLogin: "Please login first",
    sessionExpired: "Login session expired, please login again",
    fetchFailed: "Failed to fetch history records",
    detailFetchFailed: "Failed to fetch record details",
    deleteFailed: "Failed to delete record"
  },
  success: {
    recordDeleted: "Record deleted",
    reportExported: "Report exported"
  },
  logs: {
    fetchFailed: "Failed to fetch history records:",
    statsFetchFailed: "Failed to fetch statistics:",
    detailFetchFailed: "Failed to fetch record details:",
    deleteFailed: "Failed to delete record:"
  }
},    profile: {
      title: 'Personal Information',
      description: 'View and manage your account information',
      avatar: {
        change: 'Change Avatar'
      },
      info: {
        userId: 'User ID',
        username: 'Username',
        email: 'Email Address'
      },
      tabs: {
        basicInfo: 'Basic Information',
        changePassword: 'Change Password'
      },
      sections: {
        personalInfo: {
          title: 'Personal Profile',
          description: 'Update your personal information'
        },
        password: {
          title: 'Password Management',
          description: 'Please update your password regularly to protect your account'
        }
      },
      form: {
        username: 'Username',
        usernameHint: 'Username cannot be modified',
        email: 'Email Address',
        emailHint: 'Please contact the administrator to change your email',
        nickname: 'Nickname',
        nicknamePlaceholder: 'Enter your nickname',
        currentPassword: 'Current Password',
        currentPasswordPlaceholder: 'Enter your current password',
        newPassword: 'New Password',
        newPasswordPlaceholder: 'Enter new password',
        passwordHint: 'Password must be at least 8 characters',
        confirmPassword: 'Confirm Password',
        confirmPasswordPlaceholder: 'Re-enter your new password'
      },
      buttons: {
        save: 'Save Changes',
        changePassword: 'Change Password'
      },
      validation: {
        required: 'Please enter {field}',
        minLength: '{field} must be at least {length} characters',
        passwordMismatch: 'The two passwords do not match'
      },
      messages: {
        getUserInfoFailed: 'Failed to get user information',
        updateSuccess: 'Personal information updated successfully',
        updateFailed: 'Update failed: {status}',
        serverNoResponse: 'Server did not respond to request',
        requestError: 'Request error: {message}',
        passwordChangeSuccess: 'Password changed successfully',
        passwordChangeFailed: 'Failed to change password',
        selectImageFile: 'Please select an image file',
        imageSizeLimit: 'Image size cannot exceed 2MB',
        avatarUploadSuccess: 'Avatar uploaded successfully',
        avatarUploadFailed: 'Failed to upload avatar'
      },
      console: {
        userInfoLoaded: 'User information loaded:',
        loadUserInfoFailed: 'Failed to load user information:',
        fetchProfileError: 'Error fetching user profile:',
        updateUserInfoFailed: 'Failed to update user information:',
        errorResponse: 'Error response:',
        changePasswordFailed: 'Failed to change password:',
        uploadAvatarStart: 'Starting avatar upload...',
        uploadAvatarSuccess: 'Avatar upload successful, result:',
        uploadAvatarFailed: 'Failed to upload avatar:'
      }
    }
  }
};

// 当前语言
let currentLocale = localStorage.getItem('locale') || 'zh-CN';

// 翻译函数
export function t(key) {
  const keys = key.split('.');
  let result = translations[currentLocale];

  for (const k of keys) {
    if (result && result[k] !== undefined) {
      result = result[k];
    } else {
      return key; // 找不到翻译，返回键名
    }
  }

  return result;
}

export function tFormat(key, variables) {
  let text = t(key) || key;

  if (variables) {
    Object.keys(variables).forEach(varName => {
      // 替换所有{varName}为对应的值
      const regex = new RegExp(`{${varName}}`, 'g');
      text = text.replace(regex, variables[varName]);
    });
  }

  return text;
}

// 切换语言
export function setLocale(locale) {
  if (translations[locale]) {
    currentLocale = locale;
    localStorage.setItem('locale', locale);
    return true;
  }
  return false;
}

// 获取当前语言
export function getLocale() {
  return currentLocale;
}

// 创建一个Vue插件
export const i18nPlugin = {
  install(app) {
    // 全局属性
    app.config.globalProperties.$t = t;
    app.config.globalProperties.$i18n = {
      locale: currentLocale,
      t,
      setLocale,
      getLocale
    };

    // 提供方法给组合式API
    app.provide('i18n', {
      t,
      locale: currentLocale,
      setLocale,
      getLocale
    });
  }
};

export default {
  t,
  setLocale,
  getLocale,
  install: i18nPlugin.install
};