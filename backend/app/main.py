import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .security_config import check_jwt_secret, docs_enabled, docs_kwargs
from .routes import admin, agency_admin, agency_meetings, agents, announcements, audio, auth, billing, chat, convert, derived, documents, drive, feature_requests, feedback, health, jobs, keys, live, meetings, newsletter, preferences, public_jobs, review, scene_review, share, status, testimonials, topic_review, transcript, video_gen, video_output, youtube

# Fail at start-up, not at the first forged login, if sessions would be signed with a placeholder.
check_jwt_secret(os.environ, settings.JWT_SECRET)

# No /openapi.json, /docs or /redoc unless ENABLE_API_DOCS is set: they list every route, admin ones included.
app = FastAPI(title="Framewrite API", **docs_kwargs(docs_enabled(os.environ)))

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(keys.router)
app.include_router(preferences.router)
app.include_router(billing.router)
app.include_router(convert.router)
app.include_router(audio.router)
app.include_router(live.router)
app.include_router(status.router)
app.include_router(jobs.router)
app.include_router(documents.router)
app.include_router(derived.router)
app.include_router(feedback.router)
app.include_router(admin.router)
app.include_router(drive.router)
app.include_router(transcript.router)
app.include_router(review.router)
app.include_router(video_gen.router)
app.include_router(scene_review.router)
app.include_router(video_output.router)
app.include_router(meetings.router)
app.include_router(feature_requests.router)
app.include_router(topic_review.router)
app.include_router(youtube.router)
app.include_router(share.router)
app.include_router(newsletter.router)
app.include_router(testimonials.router)
app.include_router(public_jobs.router)
app.include_router(chat.router)
app.include_router(agents.router)
app.include_router(announcements.router)
app.include_router(agency_meetings.router)
app.include_router(agency_admin.router)
