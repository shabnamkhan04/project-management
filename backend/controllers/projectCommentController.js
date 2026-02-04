import Project from "../models/Project.js";

export const getComments = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId).populate("comments.author");
    res.json(project.comments || []);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const comment = {
      text,
      author: req.user?._id || null,
      createdAt: new Date(),
    };
    const project = await Project.findById(req.params.projectId);
    project.comments.push(comment);
    await project.save();
    await project.populate("comments.author");
    res.json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
