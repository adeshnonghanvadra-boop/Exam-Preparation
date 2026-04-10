import { Plus, Trash2 } from "lucide-react";

const SubjectEditor = ({ subjects, setSubjects }) => {
  const updateSubject = (subjectIndex, key, value) => {
    setSubjects((current) =>
      current.map((subject, index) => (index === subjectIndex ? { ...subject, [key]: value } : subject))
    );
  };

  const updateTopic = (subjectIndex, topicIndex, key, value) => {
    setSubjects((current) =>
      current.map((subject, index) => {
        if (index !== subjectIndex) {
          return subject;
        }

        return {
          ...subject,
          topics: subject.topics.map((topic, currentTopicIndex) =>
            currentTopicIndex === topicIndex ? { ...topic, [key]: value } : topic
          )
        };
      })
    );
  };

  const addSubject = () => {
    setSubjects((current) => [...current, { name: "", topics: [{ title: "", estimatedHours: 1, isWeak: false }] }]);
  };

  const addTopic = (subjectIndex) => {
    setSubjects((current) =>
      current.map((subject, index) =>
        index === subjectIndex
          ? { ...subject, topics: [...subject.topics, { title: "", estimatedHours: 1, isWeak: false }] }
          : subject
      )
    );
  };

  const removeSubject = (subjectIndex) => {
    setSubjects((current) => current.filter((_, index) => index !== subjectIndex));
  };

  const removeTopic = (subjectIndex, topicIndex) => {
    setSubjects((current) =>
      current.map((subject, index) =>
        index === subjectIndex
          ? { ...subject, topics: subject.topics.filter((_, currentTopicIndex) => currentTopicIndex !== topicIndex) }
          : subject
      )
    );
  };

  return (
    <div className="space-y-5">
      {subjects.map((subject, subjectIndex) => (
        <div key={subjectIndex} className="rounded-3xl border border-slate-200/70 p-4 dark:border-slate-800">
          <div className="flex items-center justify-between gap-3">
            <input
              className="input"
              placeholder={`Subject ${subjectIndex + 1}`}
              value={subject.name}
              onChange={(event) => updateSubject(subjectIndex, "name", event.target.value)}
            />
            {subjects.length > 1 ? (
              <button type="button" className="btn-secondary !px-3" onClick={() => removeSubject(subjectIndex)}>
                <Trash2 size={16} />
              </button>
            ) : null}
          </div>

          <div className="mt-4 space-y-3">
            {subject.topics.map((topic, topicIndex) => (
              <div key={topicIndex} className="grid gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-950/60 md:grid-cols-[2fr_1fr_auto_auto]">
                <input
                  className="input"
                  placeholder="Topic or chapter name"
                  value={topic.title}
                  onChange={(event) => updateTopic(subjectIndex, topicIndex, "title", event.target.value)}
                />
                <input
                  className="input"
                  type="number"
                  min="0.5"
                  step="0.5"
                  placeholder="Hours"
                  value={topic.estimatedHours}
                  onChange={(event) => updateTopic(subjectIndex, topicIndex, "estimatedHours", Number(event.target.value))}
                />
                <label className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3 text-sm text-amber-700 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                  <input
                    type="checkbox"
                    checked={topic.isWeak}
                    onChange={(event) => updateTopic(subjectIndex, topicIndex, "isWeak", event.target.checked)}
                  />
                  Weak
                </label>
                {subject.topics.length > 1 ? (
                  <button type="button" className="btn-secondary !px-3" onClick={() => removeTopic(subjectIndex, topicIndex)}>
                    <Trash2 size={16} />
                  </button>
                ) : null}
              </div>
            ))}
          </div>

          <button type="button" className="btn-secondary mt-4" onClick={() => addTopic(subjectIndex)}>
            <Plus size={16} className="mr-2" />
            Add Topic
          </button>
        </div>
      ))}

      <button type="button" className="btn-secondary w-full" onClick={addSubject}>
        <Plus size={16} className="mr-2" />
        Add Subject
      </button>
    </div>
  );
};

export default SubjectEditor;
