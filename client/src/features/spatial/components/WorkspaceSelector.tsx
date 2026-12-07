
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  DEFAULT_SPACE_DIMENSIONS
} from "@nullspace/shared";

import type { Project, Space, SpaceType } from "@nullspace/shared";

import {
  createProject,
  getProjects,
} from "../../../services/project.api";

import {
  createSpace,
  getSpacesByProject,
} from "../../../services/space.api";

interface WorkspaceSelectorProps {
  onSpaceSelected: (space: Space | null) => void;
}

function WorkspaceSelector({
  onSpaceSelected,
}: WorkspaceSelectorProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [selectedSpaceId, setSelectedSpaceId] = useState("");

  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const [spaceName, setSpaceName] = useState("");
  const [spaceType, setSpaceType] = useState<SpaceType>("room");

  const [dimensions, setDimensions] = useState({
    ...DEFAULT_SPACE_DIMENSIONS,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load projects when the component mounts.
  useEffect(() => {
    const loadProjects = async () => {
      try {
        setLoading(true);
        const data = await getProjects();

        setProjects(data);

        if (data.length > 0) {
          setSelectedProjectId(data[0]._id);
        }
      } catch {
        setError("Unable to load projects. Check your API connection.");
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
  }, []);

  // Load spaces whenever the selected project changes.
  useEffect(() => {
    if (!selectedProjectId) {
      setSpaces([]);
      setSelectedSpaceId("");
      onSpaceSelected(null);
      return;
    }

    let cancelled = false;

    const loadSpaces = async () => {
      try {
        setError("");
        setSpaces([]);
        setSelectedSpaceId("");
        onSpaceSelected(null);

        const data = await getSpacesByProject(selectedProjectId);

        if (cancelled) return;

        setSpaces(data);

        if (data.length > 0) {
          setSelectedSpaceId(data[0]._id);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load spaces for this project.");
        }
      }
    };

    loadSpaces();

    return () => {
      cancelled = true;
    };
  }, [selectedProjectId, onSpaceSelected]);

  // Notify the parent when the selected space changes.
  useEffect(() => {
    const selectedSpace =
      spaces.find((space) => space._id === selectedSpaceId) ?? null;

    onSpaceSelected(selectedSpace);
  }, [spaces, selectedSpaceId, onSpaceSelected]);

  const handleCreateProject = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!projectName.trim()) return;

    try {
      setError("");

      const project = await createProject({
        name: projectName.trim(),
        description: projectDescription.trim(),
      });

      setProjects((previous) => [...previous, project]);
      setProjectName("");
      setProjectDescription("");
      setSelectedProjectId(project._id);
    } catch {
      setError("Unable to create project.");
    }
  };

  const handleCreateSpace = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedProjectId || !spaceName.trim()) return;

    try {
      setError("");

      const space = await createSpace({
        projectId: selectedProjectId,
        name: spaceName.trim(),
        type: spaceType,
        dimensions,
      });

      setSpaces((previous) => [...previous, space]);
      setSelectedSpaceId(space._id);
      setSpaceName("");
    } catch {
      setError("Unable to create space.");
    }
  };

  if (loading) {
    return <p>Loading workspace...</p>;
  }

  return (
    <section className="workspace-selector">
      <h2>Workspace</h2>

      {error && <p className="workspace-error">{error}</p>}

      <label>
        Select Project
        <select
          value={selectedProjectId}
          onChange={(event) => setSelectedProjectId(event.target.value)}
        >
          <option value="">Choose a project</option>

          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.name}
            </option>
          ))}
        </select>
      </label>

      <form onSubmit={handleCreateProject}>
        <h3>Create Project</h3>

        <input
          value={projectName}
          onChange={(event) => setProjectName(event.target.value)}
          placeholder="Project name"
          required
        />

        <input
          value={projectDescription}
          onChange={(event) => setProjectDescription(event.target.value)}
          placeholder="Description (optional)"
        />

        <button type="submit">Create Project</button>
      </form>

      <div className="sidebar-divider" />

      <h2>Space</h2>

      <label>
        Select Space
        <select
          value={selectedSpaceId}
          onChange={(event) => setSelectedSpaceId(event.target.value)}
          disabled={!selectedProjectId || spaces.length === 0}
        >
          <option value="">Choose a space</option>

          {spaces.map((space) => (
            <option key={space._id} value={space._id}>
              {space.name}
            </option>
          ))}
        </select>
      </label>

      <form onSubmit={handleCreateSpace}>
        <h3>Create Space</h3>

        <input
          value={spaceName}
          onChange={(event) => setSpaceName(event.target.value)}
          placeholder="Space name"
          required
          disabled={!selectedProjectId}
        />

        <label>
          Space Type
          <select
            value={spaceType}
            onChange={(event) =>
              setSpaceType(event.target.value as SpaceType)
            }
            disabled={!selectedProjectId}
          >
            <option value="room">Room</option>
            <option value="office">Office</option>
            <option value="warehouse">Warehouse</option>
            <option value="custom">Custom</option>
          </select>
        </label>

        <h3>Dimensions (meters)</h3>

        {(["width", "height", "depth"] as const).map((dimension) => (
          <label key={dimension}>
            {dimension.charAt(0).toUpperCase() + dimension.slice(1)}
            <input
              type="number"
              min="1"
              value={dimensions[dimension]}
              onChange={(event) => {
                const value = Math.max(1, Number(event.target.value) || 1);

                setDimensions((previous) => ({
                  ...previous,
                  [dimension]: value,
                }));
              }}
              disabled={!selectedProjectId}
            />
          </label>
        ))}

        <button type="submit" disabled={!selectedProjectId}>
          Create Space
        </button>
      </form>
    </section>
  );
}

export default WorkspaceSelector;
