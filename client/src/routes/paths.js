export function homePathFor(user) {
  return user?.role === 'doctor' ? '/patients' : '/readings';
}
