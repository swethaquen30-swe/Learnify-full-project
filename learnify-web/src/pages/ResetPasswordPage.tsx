import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Password reset unavailable"
      description="The current Learnify password-reset API cannot verify account ownership."
    >
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert aria-hidden="true" className="mt-0.5 shrink-0 text-amber-700" size={20} />
          <div>
            <h2 className="text-sm font-semibold text-amber-950">A verified reset flow is needed</h2>
            <p className="mt-2 text-sm leading-6 text-amber-900">
              The existing endpoint changes a password from an email address and new password alone.
              This website will not expose that operation without proof of account ownership.
              Please contact your Learnify administrator for help.
            </p>
          </div>
        </div>
      </div>
      <Link
        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        to="/login"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Back to sign in
      </Link>
    </AuthLayout>
  );
}
