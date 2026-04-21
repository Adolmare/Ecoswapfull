import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Leaf } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showVerificationNotice, setShowVerificationNotice] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (showVerificationNotice) {
      setIsLogin(true);
    }
  }, [showVerificationNotice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        const session = data.session;
        const userId = data.user?.id || '';
        if (userId) localStorage.setItem('user_id', userId);
        if (session) {
          localStorage.setItem('supabase_token', session.access_token);
          localStorage.setItem('user_session', JSON.stringify(session));
        }
        toast.success("¡Sesión iniciada!");
        navigate("/", { replace: true });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        const userId = data.user?.id || '';
        if (userId) localStorage.setItem('user_id', userId);
        setShowVerificationNotice(true);
        toast.success("¡Cuenta creada! Revisa tu email para confirmar.");
      }
    } catch (err: any) {
      toast.error(err.message || "Error de autenticación");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl eco-gradient mx-auto">
            <Leaf className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">EcoSwap</h1>
          <p className="text-sm text-muted-foreground">
            {isLogin ? "Inicia sesión en tu cuenta" : "Crea tu cuenta y empieza a intercambiar"}
          </p>
        </div>

        {showVerificationNotice ? (
          <div className="rounded-3xl border border-primary/20 bg-primary/5 p-5 text-sm text-foreground">
            <p className="font-semibold text-base text-foreground mb-2">Verifica tu correo electrónico</p>
            <p className="mb-4 text-muted-foreground">
              Hemos enviado un email de confirmación a <span className="font-medium">{email}</span>.
              Revisa tu bandeja de entrada y después inicia sesión.
            </p>
            <Button type="button" variant="outline" className="w-full" onClick={() => {
              setShowVerificationNotice(false)
              setIsLogin(true)
              navigate('/auth', { replace: true })
            }}>
              Ir a iniciar sesión
            </Button>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>
              <Button type="submit" variant="eco" className="w-full" disabled={loading}>
                {loading ? "Cargando..." : isLogin ? "Iniciar sesión" : "Crear cuenta"}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              {isLogin ? "¿No tienes cuenta?" : "¿Ya tienes cuenta?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin)
                  setShowVerificationNotice(false)
                }}
                className="text-primary font-medium hover:underline"
              >
                {isLogin ? "Regístrate" : "Inicia sesión"}
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
