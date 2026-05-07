const Avatar = ({ user, size = 'md' }) => {
  const initials = user
    ? `${user.prenom?.[0] || ''}${user.nom?.[0] || ''}`.toUpperCase()
    : '??';

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-20 h-20 text-2xl',
    xl: 'w-28 h-28 text-3xl',
  };

  return (
    <div
      className={`${sizeClasses[size]} flex items-center justify-center bg-gradient-to-br from-blood to-blood-dark text-cream font-display font-bold tracking-tight border border-cream/10 select-none`}
    >
      {initials}
    </div>
  );
};

export default Avatar;