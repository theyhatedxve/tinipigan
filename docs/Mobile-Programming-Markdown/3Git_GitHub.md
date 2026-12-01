<!-- Source page 1 -->

### GIT AND GITHUB  

backups and backups and backups

![Original page 1](assets/3Git_GitHub/page-001.png)

<!-- Source page 2 -->

### Git and GitHub  

- The Local Engine • The Remote Cloud  
- A distributed version control • Cloud-based hosting service that  
  system installed directly on your manages your Git repositories  
  machine.  
    - It acts as the central hub for  
- Tracks modifications in your team collaboration, providing  
  source code over time, allows powerful tools for code review,  
  you to revert to previous states, issue tracking, continuous  
  and enables branching for integration (CI/CD), and  
  isolated feature development open-source project  
  without requiring an internet management.  
  connection.

![Original page 2](assets/3Git_GitHub/page-002.png)

<!-- Source page 3 -->

### Core Vocabularies  

- Repository (Repo): A project folder containing all project files and the complete revision history  
  tracked inside a hidden .git folder.  
- Commit: A permanent snapshot of your staged changes saved to the project history, identified by a  
  unique SHA-1 hash.  
- Branch: An isolated workspace/line of development where you can build features without affecting  
  the production code  
- Clone: Downloading a complete copy of an existing remote repository onto your local computer.  
- Fork: Creating a personal copy of someone else's GitHub repository directly under your GitHub  
  account.  
- Pull Request (PR): A GitHub feature that allows developers to propose changes, discuss modifications,  
  and request code reviews before merging into a target branch.  
- Merge: The process of taking code changes from one branch and combining them into another.  
- HEAD: A pointer reference indicating the current branch and commit you are actively viewing or  
  working on.

![Original page 3](assets/3Git_GitHub/page-003.png)

<!-- Source page 4 -->

Three-Stage Architecture  
1\. Working Directory • Working Directory (Workspace): The active file  
system on your computer where you write, edit,  
2\. Staging Area  
and delete files. Changes here are unrecorded  
3\. Local Repository  
until explicitly staged.  
- Staging Area (Index): The drafting zone or  
  preparation buffer. It allows you to selectively  
  choose which specific files and modifications will be  
  packaged into the next commit snapshot.  
- Git Directory (Local Repository): The permanent  
  local database. When you commit, snapshots from  
  the staging area are stored here permanently in the  
  version history.

![Original page 4](assets/3Git_GitHub/page-004.png)

<!-- Source page 5 -->

ESSENTIAL GIT \& GITHUB COMMANDS

![Original page 5](assets/3Git_GitHub/page-005.png)

<!-- Source page 6 -->

- Setup \& Initialization  
    - git init: Initializes a brand-new, empty Git repository in the current folder.  
    - git clone \<repo-url\>: Copies an existing remote GitHub repository to your  
      local machine.  
- Daily Development Cycle  
    - git status: Shows the state of the working directory and staging area  
      (untracked, modified, or staged files).  
    - git add \<file\>: Stages a specific file. Use git add . to stage all modified  
      and new files.  
    - git commit -m "message": Permanently saves staged changes to the  
      local repository with an informative description.  
    - git log --oneline: Displays a concise, chronological list of past commits.

![Original page 6](assets/3Git_GitHub/page-006.png)

<!-- Source page 7 -->

- Branching \& Merging  
    - git branch \<name\>: Creates a new branch.  
    - git switch \<name\> (or git checkout \<name\>): Switches to the specified  
      branch.  
    - git switch -c \<name\>: Creates and immediately switches to a new  
      branch.  
    - git merge \<branch-name\>: Integrates changes from the target branch  
      into your active branch.  
- Remote Collaboration (GitHub)  
    - git remote add origin \<url\>: Links your local repository to a remote GitHub  
      repository.  
    - git pull origin \<branch\>: Fetches and merges updates from the remote  
      GitHub branch into your current local branch.  
    - git push -u origin \<branch\>: Uploads your local commits to the remote  
      branch on GitHub.

![Original page 7](assets/3Git_GitHub/page-007.png)

<!-- Source page 8 -->

- Savior Commands  
    - Git checkout \<commit-hash\>: Checks out a previous snapshot of a  
      committed change.  
    - Git reset --soft \<commit-hash\>: Undoes the committed changes and  
      stages them, up to before the specified commit-hash.  
    - Git reset \<commit-hash\>: Undoes the committed changes and un-stages  
      them, up to before the specified commit-hash.  
    - Git reset --hard \<commit-hash\>: Undoes the committed changes and  
      deletes them, up to before the specified commit –hash.

![Original page 8](assets/3Git_GitHub/page-008.png)

<!-- Source page 9 -->

BEST PRACTICES FOR GIT \& GITHUB

![Original page 9](assets/3Git_GitHub/page-009.png)

<!-- Source page 10 -->

- Make Atomic Commits: Keep commits small and focused on a single task or  
  fix. Avoid grouping unrelated features into a single massive commit.  
- Write Clear Commit Messages: Use the imperative mood in present tense  
  (e.g., Add user authentication module instead of added some auth stuff).  
- Never Push Directly to main: Treat main as stable, deployable code. Always  
  create descriptive feature branches (e.g., feature/login-screen,  
  fix/navbar-overflow) and integrate via Pull Requests.  
- Pull Before You Push: Run git pull frequently before starting work and before  
  pushing to catch and resolve merge conflicts early.  
- Leverage .gitignore: Keep project repositories clean by ignoring  
  dependencies (node\_modules/), build outputs (dist/, .expo/), OS files  
  (.DS\_Store), and sensitive credentials (.env).  
- Review Code via Pull Requests: Require at least one peer code review on  
  GitHub before merging branches to catch bugs and maintain coding  
  standards across the team.

![Original page 10](assets/3Git_GitHub/page-010.png)

<!-- Source page 11 -->

- Make Atomic Commits: Keep commits small and focused on a single task or  
  fix. Avoid grouping unrelated features into a single massive commit.  
- Write Clear Commit Messages: Use the imperative mood in present tense  
  (e.g., Add user authentication module instead of added some auth stuff).  
- Never Push Directly to main: Treat main as stable, deployable code. Always  
  create descriptive feature branches (e.g., feature/login-screen,  
  fix/navbar-overflow) and integrate via Pull Requests.  
- Pull Before You Push: Run git pull frequently before starting work and before  
  pushing to catch and resolve merge conflicts early.  
- Leverage .gitignore: Keep project repositories clean by ignoring  
  dependencies (node\_modules/), build outputs (dist/, .expo/), OS files  
  (.DS\_Store), and sensitive credentials (.env).  
- Review Code via Pull Requests: Require at least one peer code review on  
  GitHub before merging branches to catch bugs and maintain coding  
  standards across the team.

![Original page 11](assets/3Git_GitHub/page-011.png)

<!-- Source page 12 -->

Additional Learning Materials  
- [How to install git on Windows 10/11 \[ 2026 Update \] GIT Tutorial \| Complete](<https://www.youtube.com/watch?v=TT8ktVp5j-k>)  
  [Guide](<https://www.youtube.com/watch?v=TT8ktVp5j-k>)  
- [Git \& GitHub Tutorial \| Visualized Git Course for Beginner \& Professional](<https://www.youtube.com/watch?v=S7XpTAnSDL4&t=1405s>)  
  [Developers in 2024](<https://www.youtube.com/watch?v=S7XpTAnSDL4&t=1405s>)  
- [Git and GitHub Tutorial for Beginners](<https://www.youtube.com/watch?v=tRZGeaHPoaw&t=456s>)  
- [How To Use GitHub For Beginners](<https://www.youtube.com/watch?v=a9u2yZvsqHA>)

![Original page 12](assets/3Git_GitHub/page-012.png)
