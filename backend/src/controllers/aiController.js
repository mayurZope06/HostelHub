import Student from '../models/Student.js';
import Room from '../models/Room.js';
import Fee from '../models/Fee.js';
import Complaint from '../models/Complaint.js';
import Notice from '../models/Notice.js';

const DEFAULT_DECIDER_URL = 'https://integrate.api.nvidia.com/v1/decisions';
const DEFAULT_DECIDER_MODEL = 'perplexity-ai/pplx-decider-v1.3';

const COMPLAINT_CATEGORIES = [
  'Electrical',
  'Plumbing',
  'Internet / Wi-Fi',
  'Furniture',
  'Cleaning & Housekeeping',
  'Mess / Food',
  'Security',
  'Other',
];

const PRIORITY_LEVELS = ['Low', 'Medium', 'High', 'Urgent'];

const INTENTS = [
  'room_info',
  'fees_status',
  'complaints_status',
  'file_complaint',
  'notices_info',
  'occupancy_summary',
  'general_help',
];

const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN')}`;
};

/**
 * Call NVIDIA Build Perplexity Decider v1.3 (/v1/decisions)
 * Supports structured classification, routing, and scoring.
 */
const callNvidiaDecider = async ({ state, questions }) => {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }

  const url = process.env.NVIDIA_DECIDER_URL || DEFAULT_DECIDER_URL;
  const model = process.env.NVIDIA_DECIDER_MODEL || DEFAULT_DECIDER_MODEL;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model, state, questions }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.warn(`⚠️ NVIDIA Decider API returned ${response.status}: ${errText.slice(0, 200)}`);
      return null;
    }

    const data = await response.json();
    return data;
  } catch (err) {
    console.warn(`⚠️ NVIDIA Decider API request failed: ${err.message}`);
    return null;
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Defensively extract a question's answer and confidence from /v1/decisions output.
 */
const extractDecision = (apiResponse, key, allowedValues = null) => {
  if (!apiResponse || typeof apiResponse !== 'object') return null;

  const container =
    apiResponse.decisions?.[key] ??
    apiResponse.answers?.[key] ??
    apiResponse.results?.[key] ??
    apiResponse.outputs?.[key] ??
    apiResponse[key];

  if (container === undefined || container === null) return null;

  if (typeof container === 'string' || typeof container === 'boolean') {
    return { value: String(container), confidence: null };
  }

  if (typeof container === 'object') {
    const rawValue =
      container.choice ??
      container.value ??
      container.answer ??
      container.decision ??
      container.label ??
      container.selected;

    let confidence =
      container.confidence ??
      container.probability ??
      container.prob ??
      container.score ??
      null;

    // Handle probability map objects (e.g. { probs: { Plumbing: 0.91, ... } })
    const probMap = container.probabilities || container.probs || container.scores;
    if (!rawValue && probMap && typeof probMap === 'object') {
      const entries = Object.entries(probMap).filter(
        ([k, v]) => typeof v === 'number' && (!allowedValues || allowedValues.includes(k))
      );
      if (entries.length > 0) {
        entries.sort((a, b) => b[1] - a[1]);
        return { value: entries[0][0], confidence: entries[0][1] };
      }
    }

    if (rawValue !== undefined && rawValue !== null) {
      if (typeof confidence === 'object' && confidence !== null) {
        confidence = confidence[String(rawValue)] ?? null;
      }
      return {
        value: String(rawValue),
        confidence: typeof confidence === 'number' ? confidence : null,
      };
    }
  }

  return null;
};

/**
 * Local fallback classifier used only when NVIDIA API key is missing or unreachable.
 */
const fallbackClassifyIntent = (message) => {
  const m = message.toLowerCase();
  if (/(file|report|submit|raise|new complaint|broken|leak|not working|repair|fix|issue in)/.test(m)) {
    return { intent: 'file_complaint', confidence: null };
  }
  if (/(fee|invoice|pay|payment|due|overdue|balance|receipt|rent|pending amount|bill)/.test(m)) {
    return { intent: 'fees_status', confidence: null };
  }
  if (/(complaint|ticket|grievance|status of my|maintenance|resolved|in progress)/.test(m)) {
    return { intent: 'complaints_status', confidence: null };
  }
  if (/(notice|announcement|alert|news|circular|mess menu|event|rule)/.test(m)) {
    return { intent: 'notices_info', confidence: null };
  }
  if (/(vacant|occupancy|available bed|empty room|how many room|capacity|summary|overview|stats)/.test(m)) {
    return { intent: 'occupancy_summary', confidence: null };
  }
  if (/(room|bed|roommate|block|allot|floor|amenities|my room)/.test(m)) {
    return { intent: 'room_info', confidence: null };
  }
  return { intent: 'general_help', confidence: null };
};

const fallbackClassifyComplaint = (text) => {
  const t = text.toLowerCase();
  let category = 'Other';
  if (/(fan|light|bulb|switch|socket|power|electric|ac|geyser|shock|spark|wiring)/.test(t)) {
    category = 'Electrical';
  } else if (/(water|leak|pipe|tap|drain|toilet|washroom|flush|bathroom|shower|sink)/.test(t)) {
    category = 'Plumbing';
  } else if (/(wifi|wi-fi|internet|network|lan|router|slow|disconnect)/.test(t)) {
    category = 'Internet / Wi-Fi';
  } else if (/(bed|chair|table|desk|cupboard|locker|door|window|lock|broken wood|mattress)/.test(t)) {
    category = 'Furniture';
  } else if (/(clean|dirty|dust|garbage|trash|smell|pest|mosquito|housekeep|sweep|mop)/.test(t)) {
    category = 'Cleaning & Housekeeping';
  } else if (/(food|mess|meal|dining|canteen|breakfast|lunch|dinner|stale|hygiene)/.test(t)) {
    category = 'Mess / Food';
  } else if (/(security|guard|stranger|theft|stolen|cctv|gate|entry|safety|lockout)/.test(t)) {
    category = 'Security';
  }

  let priority = 'Medium';
  if (/(fire|spark|shock|flood|emergency|urgent|theft|medical|gas|short circuit|trapped|major leak)/.test(t)) {
    priority = 'Urgent';
  } else if (/(no water|no power|broken lock|cannot sleep|outage|down|clogged|overflow|unsafe)/.test(t)) {
    priority = 'High';
  } else if (/(minor|small|slight|flicker|cosmetic|noise|request|suggestion)/.test(t)) {
    priority = 'Low';
  }

  return {
    category,
    priority,
    isUrgent: priority === 'Urgent',
  };
};

/**
 * Helper to resolve the linked Student record for a logged-in student user.
 */
const resolveStudentForUser = async (user) => {
  if (user.studentId) {
    const byId = await Student.findById(user.studentId).populate('currentRoom');
    if (byId) return byId;
  }
  const byAccount = await Student.findOne({ userAccount: user._id }).populate('currentRoom');
  if (byAccount) return byAccount;
  return Student.findOne({ email: user.email }).populate('currentRoom');
};

/**
 * Build live, role-scoped answers from the HostelHub database.
 */
const buildAnswerForIntent = async ({ intent, user, message, complaintGuess }) => {
  const isAdmin = user.role === 'admin';
  const student = !isAdmin ? await resolveStudentForUser(user) : null;

  switch (intent) {
    case 'room_info': {
      if (!isAdmin) {
        if (!student || !student.currentRoom) {
          return {
            answer:
              "You don't currently have a room allotted in HostelHub. Please contact the hostel warden or check the Notices page for allotment updates.",
            actions: [{ label: 'Open Student Portal', path: '/portal' }],
          };
        }
        const room = student.currentRoom;
        const roommates = await Student.find({ currentRoom: room._id });
        const others = roommates
          .filter((r) => String(r._id) !== String(student._id))
          .map((r) => `${r.firstName} ${r.lastName}`);

        const amenitiesText = Array.isArray(room.amenities) && room.amenities.length
          ? room.amenities.join(', ')
          : 'Standard amenities';

        return {
          answer: [
            `Your room is **${room.roomNumber}** (${room.block}, Floor ${room.floor}, ${room.roomType}).`,
            `Occupancy: **${room.occupiedBeds}/${room.capacity}** beds • Semester fee: **${formatCurrency(room.feePerSemester)}**.`,
            `Roommates: ${others.length ? others.join(', ') : 'None currently assigned'}.`,
            `Amenities: ${amenitiesText}.`,
          ].join('\n'),
          actions: [{ label: 'Open My Portal', path: '/portal' }],
        };
      }

      const rooms = await Room.find();
      const vacantRooms = rooms.filter((r) => r.status !== 'Maintenance' && r.occupiedBeds < r.capacity);
      const totalVacantBeds = vacantRooms.reduce((sum, r) => sum + Math.max(0, r.capacity - r.occupiedBeds), 0);
      const preview = vacantRooms
        .slice(0, 5)
        .map((r) => `${r.roomNumber} (${r.block}: ${r.capacity - r.occupiedBeds} bed${r.capacity - r.occupiedBeds === 1 ? '' : 's'} free)`)
        .join(', ');

      return {
        answer: [
          `There are **${vacantRooms.length}** rooms with open beds (**${totalVacantBeds} vacant beds** across ${rooms.length} rooms).`,
          preview ? `Top available: ${preview}${vacantRooms.length > 5 ? ', ...' : ''}.` : 'All active rooms are currently full.',
        ].join('\n'),
        actions: [
          { label: 'View Rooms', path: '/rooms' },
          { label: 'Allot a Room', path: '/allocations' },
        ],
      };
    }

    case 'fees_status': {
      if (!isAdmin) {
        if (!student) {
          return {
            answer: 'No student profile is linked to your account yet, so I cannot look up fee invoices.',
            actions: [{ label: 'Open Portal', path: '/portal' }],
          };
        }
        const fees = await Fee.find({ student: student._id }).sort('-createdAt');
        if (!fees.length) {
          return {
            answer: 'You have no fee invoices on record right now.',
            actions: [{ label: 'Open Portal', path: '/portal' }],
          };
        }
        const pending = fees.filter((f) => f.status !== 'Paid');
        const totalRemaining = pending.reduce((sum, f) => sum + Math.max(0, (f.amount || 0) - (f.paidAmount || 0)), 0);
        const totalPaid = fees.reduce((sum, f) => sum + (f.paidAmount || 0), 0);

        if (pending.length === 0) {
          return {
            answer: `You're all caught up! All **${fees.length}** invoice(s) are **Paid** (total paid: **${formatCurrency(totalPaid)}**).`,
            actions: [{ label: 'View Receipts', path: '/portal' }],
          };
        }

        const list = pending
          .slice(0, 3)
          .map((f) => {
            const rem = Math.max(0, (f.amount || 0) - (f.paidAmount || 0));
            return `• ${f.title || f.invoiceNumber}: **${formatCurrency(rem)}** remaining (${f.status})`;
          })
          .join('\n');

        return {
          answer: `You have **${pending.length}** unpaid invoice(s) totaling **${formatCurrency(totalRemaining)}** due:\n${list}`,
          actions: [{ label: 'Pay / View Fees', path: '/portal' }],
        };
      }

      const fees = await Fee.find();
      let totalInvoiced = 0;
      let totalCollected = 0;
      let totalPending = 0;
      let overdueCount = 0;

      fees.forEach((f) => {
        totalInvoiced += f.amount || 0;
        totalCollected += f.paidAmount || 0;
        const rem = Math.max(0, (f.amount || 0) - (f.paidAmount || 0));
        if (f.status !== 'Paid') totalPending += rem;
        if (f.status === 'Overdue') overdueCount++;
      });

      const pct = totalInvoiced > 0 ? ((totalCollected / totalInvoiced) * 100).toFixed(1) : '0.0';
      return {
        answer: [
          `Total invoiced: **${formatCurrency(totalInvoiced)}** • Collected: **${formatCurrency(totalCollected)}** (${pct}%).`,
          `Outstanding balance: **${formatCurrency(totalPending)}** across ${fees.filter((f) => f.status !== 'Paid').length} open invoice(s) (**${overdueCount}** overdue).`,
        ].join('\n'),
        actions: [{ label: 'Manage Fees', path: '/fees' }],
      };
    }

    case 'complaints_status': {
      const query = !isAdmin && student ? { student: student._id } : {};
      const complaints = await Complaint.find(query).sort('-createdAt');
      const pending = complaints.filter((c) => c.status === 'Pending').length;
      const inProgress = complaints.filter((c) => c.status === 'In Progress').length;
      const resolved = complaints.filter((c) => c.status === 'Resolved').length;
      const urgentOpen = complaints.filter(
        (c) => c.priority === 'Urgent' && c.status !== 'Resolved' && c.status !== 'Rejected'
      ).length;

      if (!complaints.length) {
        return {
          answer: isAdmin
            ? 'There are currently no maintenance complaints filed.'
            : "You haven't filed any maintenance complaints yet.",
          actions: [{ label: 'Go to Complaints', path: isAdmin ? '/complaints' : '/portal' }],
        };
      }

      const recent = complaints
        .slice(0, 3)
        .map((c) => `• ${c.title} (${c.category} • ${c.priority}) — **${c.status}**`)
        .join('\n');

      return {
        answer: [
          `${isAdmin ? 'Hostel' : 'Your'} tickets: **${pending}** Pending, **${inProgress}** In Progress, **${resolved}** Resolved${urgentOpen ? ` (**${urgentOpen} Urgent open**)` : ''}.`,
          `Latest:\n${recent}`,
        ].join('\n'),
        actions: [{ label: 'Open Complaints', path: isAdmin ? '/complaints' : '/portal' }],
      };
    }

    case 'file_complaint': {
      const predicted = complaintGuess || fallbackClassifyComplaint(message);
      const roomLabel = student?.currentRoom?.roomNumber ? ` for room **${student.currentRoom.roomNumber}**` : '';
      return {
        answer: [
          `I classified this issue${roomLabel} as:`,
          `• Category: **${predicted.category}**`,
          `• Suggested Priority: **${predicted.priority}**${predicted.priority === 'Urgent' ? ' ⚠️ (Urgent)' : ''}`,
          `Click below to open the complaint form with these details ready to submit.`,
        ].join('\n'),
        suggestedComplaint: {
          title: message.trim().slice(0, 80),
          description: message.trim(),
          category: predicted.category,
          priority: predicted.priority,
          roomNumber: student?.currentRoom?.roomNumber || '',
        },
        actions: [{ label: 'Open Complaints', path: isAdmin ? '/complaints' : '/portal' }],
      };
    }

    case 'notices_info': {
      const notices = await Notice.find().sort({ isPinned: -1, createdAt: -1 }).limit(3);
      if (!notices.length) {
        return {
          answer: 'There are no active notices posted on the board right now.',
          actions: [{ label: 'View Notices', path: '/notices' }],
        };
      }
      const list = notices
        .map((n) => `• ${n.isPinned ? '📌 ' : ''}**${n.title}** (${n.category} • ${n.targetAudience})`)
        .join('\n');

      return {
        answer: `Here are the latest HostelHub announcements:\n${list}`,
        actions: [{ label: 'Open Notice Board', path: '/notices' }],
      };
    }

    case 'occupancy_summary': {
      const [totalStudents, allocatedStudents, rooms, openComplaints] = await Promise.all([
        Student.countDocuments(),
        Student.countDocuments({ currentRoom: { $ne: null } }),
        Room.find(),
        Complaint.countDocuments({ status: 'Pending' }),
      ]);
      const capacity = rooms.reduce((sum, r) => sum + (r.capacity || 0), 0);
      const occupied = rooms.reduce((sum, r) => sum + (r.occupiedBeds || 0), 0);
      const vacant = Math.max(0, capacity - occupied);
      const rate = capacity > 0 ? ((occupied / capacity) * 100).toFixed(1) : '0.0';

      if (!isAdmin) {
        return {
          answer: `Currently **${rooms.length}** rooms are configured across HostelHub, with **${vacant} vacant beds** available (${rate}% occupancy).`,
          actions: [{ label: 'Open My Portal', path: '/portal' }],
        };
      }

      return {
        answer: [
          `**Hostel Operations Snapshot**`,
          `• Residents: **${totalStudents}** total (**${allocatedStudents}** allotted, **${Math.max(0, totalStudents - allocatedStudents)}** unallocated)`,
          `• Beds: **${occupied}/${capacity}** occupied (**${rate}%** • **${vacant}** vacant)`,
          `• Pending Complaints: **${openComplaints}**`,
        ].join('\n'),
        actions: [
          { label: 'Dashboard', path: '/' },
          { label: 'Rooms', path: '/rooms' },
        ],
      };
    }

    default: {
      return {
        answer: isAdmin
          ? 'I can route your request and pull live HostelHub data! Try asking:\n• "Show vacant rooms"\n• "Fee collection summary"\n• "How many pending complaints?"\n• "Latest notices"\n• Or paste an issue to classify its category & priority.'
          : 'I can help you check your live HostelHub details or classify a maintenance issue! Try asking:\n• "What is my room info?"\n• "Do I have pending fees?"\n• "Status of my complaints"\n• "Latest hostel notices"\n• Or describe a problem like "Fan is not working in my room".',
        actions: [
          { label: isAdmin ? 'Dashboard' : 'My Portal', path: isAdmin ? '/' : '/portal' },
          { label: 'Notices', path: '/notices' },
        ],
      };
    }
  }
};

// @desc    Route user message via NVIDIA Perplexity Decider v1.3 and answer with live DB data
// @route   POST /api/ai/chat
// @access  Private
export const chatWithAssistant = async (req, res, next) => {
  try {
    const message = String(req.body?.message || '').trim();
    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const deciderResponse = await callNvidiaDecider({
      state: `User role: ${req.user.role}\nApplication: HostelHub (Smart Hostel Management System)\nUser message: "${message}"`,
      questions: {
        intent: {
          type: 'choice',
          instructions: 'Classify what the user wants in HostelHub.',
          criteria: {
            room_info: 'Asking about assigned room, roommates, amenities, block, or vacant rooms.',
            fees_status: 'Asking about fee invoices, pending payments, overdue balances, rent, or receipts.',
            complaints_status: 'Asking to check status or list existing maintenance complaints/tickets.',
            file_complaint: 'Reporting a new broken item, leak, outage, or maintenance problem to file.',
            notices_info: 'Asking about announcements, notices, alerts, mess updates, or hostel rules.',
            occupancy_summary: 'Asking for overall hostel occupancy, bed counts, or operations summary.',
            general_help: 'Greeting, unclear request, or general question about how to use HostelHub.',
          },
        },
        category: {
          type: 'choice',
          instructions: 'If the message describes a hostel maintenance issue, pick the best category.',
          criteria: Object.fromEntries(COMPLAINT_CATEGORIES.map((c) => [c, `${c} related hostel issue`])),
        },
        priority: {
          type: 'choice',
          instructions: 'If the message describes a hostel maintenance issue, pick the urgency level.',
          criteria: {
            Low: 'Minor inconvenience or routine request.',
            Medium: 'Standard repair needing normal attention.',
            High: 'Major disruption needing prompt attention.',
            Urgent: 'Safety risk, electrical hazard, flooding, theft, or emergency.',
          },
        },
      },
    });

    const intentDecision = extractDecision(deciderResponse, 'intent', INTENTS);
    const catDecision = extractDecision(deciderResponse, 'category', COMPLAINT_CATEGORIES);
    const prioDecision = extractDecision(deciderResponse, 'priority', PRIORITY_LEVELS);

    let intent = intentDecision && INTENTS.includes(intentDecision.value) ? intentDecision.value : null;
    let confidence = intentDecision?.confidence ?? null;
    let source = 'nvidia-decider';

    if (!intent) {
      const fb = fallbackClassifyIntent(message);
      intent = fb.intent;
      confidence = fb.confidence;
      source = 'fallback';
    }

    const fbComplaint = fallbackClassifyComplaint(message);
    const complaintGuess = {
      category:
        catDecision && COMPLAINT_CATEGORIES.includes(catDecision.value)
          ? catDecision.value
          : fbComplaint.category,
      priority:
        prioDecision && PRIORITY_LEVELS.includes(prioDecision.value)
          ? prioDecision.value
          : fbComplaint.priority,
    };

    const result = await buildAnswerForIntent({
      intent,
      user: req.user,
      message,
      complaintGuess,
    });

    res.json({
      success: true,
      data: {
        intent,
        confidence,
        source,
        model: process.env.NVIDIA_DECIDER_MODEL || DEFAULT_DECIDER_MODEL,
        ...result,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Auto-classify a complaint's category and priority via NVIDIA Perplexity Decider v1.3
// @route   POST /api/ai/classify-complaint
// @access  Private
export const classifyComplaint = async (req, res, next) => {
  try {
    const title = String(req.body?.title || '').trim();
    const description = String(req.body?.description || '').trim();
    const combined = [title, description].filter(Boolean).join('\n');

    if (!combined) {
      return res.status(400).json({
        success: false,
        message: 'Provide a complaint title or description to classify',
      });
    }

    const deciderResponse = await callNvidiaDecider({
      state: `Hostel maintenance complaint:\n${combined}`,
      questions: {
        category: {
          type: 'choice',
          instructions: 'Assign the single best maintenance category for this hostel complaint.',
          criteria: {
            Electrical: 'Fans, lights, bulbs, switches, sockets, AC, geyser, wiring, power outage.',
            Plumbing: 'Water leaks, taps, pipes, drains, toilets, showers, washroom flooding.',
            'Internet / Wi-Fi': 'Wi-Fi, LAN, router, slow internet, network disconnection.',
            Furniture: 'Beds, chairs, tables, cupboards, lockers, doors, locks, windows.',
            'Cleaning & Housekeeping': 'Dirty areas, garbage, pests, odor, sweeping, mopping.',
            'Mess / Food': 'Dining hall, food quality, meal issues, kitchen hygiene.',
            Security: 'Safety, unauthorized entry, CCTV, theft, gate/access issues.',
            Other: 'Anything that does not fit the above categories.',
          },
        },
        priority: {
          type: 'choice',
          instructions: 'Select the urgency/priority level for handling this complaint.',
          criteria: {
            Low: 'Minor inconvenience, cosmetic issue, or non-urgent request.',
            Medium: 'Standard maintenance issue requiring normal turnaround.',
            High: 'Important disruption affecting daily living (no water/power/broken lock).',
            Urgent: 'Immediate safety hazard, electrical sparks, flooding, theft, or emergency.',
          },
        },
        is_urgent: {
          type: 'noul',
          instructions: 'Does this complaint represent an immediate safety hazard or emergency requiring instant warden attention?',
          criteria: {
            true: 'Fire, sparks, electric shock, major flooding, theft, medical or security threat.',
            false: 'Non-emergency issue that can be scheduled through normal maintenance.',
          },
        },
      },
    });

    const catDecision = extractDecision(deciderResponse, 'category', COMPLAINT_CATEGORIES);
    const prioDecision = extractDecision(deciderResponse, 'priority', PRIORITY_LEVELS);
    const urgentDecision = extractDecision(deciderResponse, 'is_urgent');

    const fb = fallbackClassifyComplaint(combined);
    const usedNvidia = Boolean(catDecision || prioDecision || urgentDecision);

    const category =
      catDecision && COMPLAINT_CATEGORIES.includes(catDecision.value) ? catDecision.value : fb.category;
    const priority =
      prioDecision && PRIORITY_LEVELS.includes(prioDecision.value) ? prioDecision.value : fb.priority;
    const isUrgent = urgentDecision
      ? urgentDecision.value.toLowerCase() === 'true'
      : priority === 'Urgent';

    res.json({
      success: true,
      data: {
        category,
        priority: isUrgent ? 'Urgent' : priority,
        isUrgent,
        confidence: {
          category: catDecision?.confidence ?? null,
          priority: prioDecision?.confidence ?? null,
        },
        source: usedNvidia ? 'nvidia-decider' : 'fallback',
        model: process.env.NVIDIA_DECIDER_MODEL || DEFAULT_DECIDER_MODEL,
      },
    });
  } catch (error) {
    next(error);
  }
};
