import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { logout } from '@/store/authSlice';
import { Button } from '@/components/ui/button';
import { LogOut, User, Info, Home, ShieldAlert } from 'lucide-react';

const Navbar = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="text-xl font-bold tracking-tight text-primary flex items-center gap-2">
            <div className="p-1 bg-primary text-primary-foreground rounded-lg">
              <Home size={20} />
            </div>
            <span>FusionApp</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-1">
            <Link to="/">
              <Button variant="ghost" size="sm" className="gap-2">
                <Home size={16} /> Bosh sahifa
              </Button>
            </Link>
            <Link to="/instructions">
              <Button variant="ghost" size="sm" className="gap-2">
                <Info size={16} /> Yo'riqnoma
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 rounded-full text-xs font-medium animate-pulse border border-yellow-200 dark:border-yellow-800">
            <ShieldAlert size={14} />
            SAYT TEST REJIMIDA
          </div>

          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end text-sm">
                <span className="font-semibold">{user.username}</span>
                <span className="text-xs text-muted-foreground capitalize">{user.type}</span>
              </div>
              <Button variant="outline" size="icon" className="rounded-full">
                <User size={18} />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut size={18} />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost">Kirish</Button>
              </Link>
              <Link to="/register">
                <Button>Ro'yxatdan o'tish</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
