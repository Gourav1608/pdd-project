"""Persist kill-switch resets, including legacy resets logged in the description."""
from alembic import op
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("kill_switch_events", sa.Column("reset_at", sa.DateTime(timezone=True)))
    op.execute("UPDATE kill_switch_events SET reset_at = CURRENT_TIMESTAMP "
               "WHERE description LIKE '% | Reset by % at %'")


def downgrade():
    op.drop_column("kill_switch_events", "reset_at")
