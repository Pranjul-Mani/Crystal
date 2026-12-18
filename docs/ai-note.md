# Why this AI feature?

A numerical rating tells an employee how the month went, but often leaves them unsure what to do next. The feedback coach helps managers turn rough notes into constructive feedback with a grounded strength and a practical action for the next month. That directly improves the core check-in, rather than adding a separate chatbot.

The model receives only the draft comment and three scores, without employee names or identifiers. It is instructed to preserve facts, avoid invented evidence, request examples when the draft is vague, and never change ratings or make employment decisions. The manager sees the suggestion, can dismiss or edit it, and remains responsible for saving the final review. API failures leave the original draft intact.

With more time, I would evaluate drafts with managers against a rubric for factual consistency, usefulness, tone, and bias; track acceptance and editing rates; add per-manager rate limits; support team-specific feedback guidelines; and use a provider configuration with suitable employee-data protections before production use.

Implementation status: server-side Gemini integration is implemented. Live generation requires the owner's Supabase deployment, GEMINI_API_KEY, and an available free-tier GEMINI_MODEL; it is not simulated in the local demo.
