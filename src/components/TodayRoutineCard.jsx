import { Link } from 'react-router'

function TodayRoutineCard({ routine }) {
  return (
    <Link to="/rutina" className="block rounded-3xl bg-white p-4 ring-1 ring-brand-100 transition active:scale-[0.98]">

      <p className="font-bold">{routine.name}</p>
      <ul className="mt-3 space-y-2">
        {routine.exercises.map((exercise) => (
          <li key={exercise.id} className="flex items-center justify-between gap-3 text-sm">
            <span className="truncate">{exercise.name}</span>
            <span className="shrink-0 rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">
              {exercise.sets} × {exercise.reps}
            </span>
          </li>
        ))}
      </ul>
      
    </Link>
  )
}

export default TodayRoutineCard