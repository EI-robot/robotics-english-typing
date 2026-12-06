(function (root) {
  'use strict';
  const lessons = [
    {
      title: '描述一次稳定抓握',
      terms: [['grasp stability','抓握稳定性'],['contact force','接触力'],['slip','滑移']],
      article: 'A three-finger hand lifts a small box from a table. During the first trial, the box slips as the wrist accelerates. The team checks grasp stability by repeating the lift at a lower speed and recording the contact force at each finger. The box stays in place during the slower trial. This observation gives the team a useful clue, but it does not establish the cause of the original slip.',
      question: 'Which change did the team make before repeating the lift?', options: ['They used a larger box.', 'They lowered the lifting speed.', 'They replaced a finger.'], answer: 1,
      speaking: 'Role-play a lab debrief. Ask me what changed between the trials and what I would measure next.',
      writing: '写一段实验复盘。先报告观察，再提出一个待验证的滑移原因。'
    },
    {
      title: '区分法向力和切向力',
      terms: [['normal force','法向力'],['tangential force','切向力'],['friction coefficient','摩擦系数']],
      article: 'In a simple test, a fingertip presses against a flat surface while a second actuator pulls the sample sideways. The normal force acts perpendicular to the surface. The tangential force acts along the surface and grows as the pull increases. The team estimates a friction coefficient from the forces near the onset of sliding. The estimate applies to the tested surfaces and conditions, which must be listed in the report.',
      question: 'Which force acts perpendicular to the surface?', options: ['The normal force.', 'The tangential force.', 'Both forces.'], answer: 0,
      speaking: 'Ask me to explain how I would compare two fingertip materials without confusing the two force directions.',
      writing: '用英文说明测量步骤，并写出比较两种指尖材料时要保持一致的条件。'
    },
    {
      title: '用约束描述接触',
      terms: [['friction cone','摩擦锥'],['contact normal','接触法线'],['unilateral constraint','单边约束']],
      article: 'The team models each point contact using a contact normal and an approximate friction cone. The cone describes which combinations of normal and tangential force can be supported without sliding in this model. A unilateral constraint prevents the simulated fingertip from pulling on the object. In the review, the engineer draws the normal direction before discussing the force limits, because a wrong sign would change the meaning of the calculation.',
      question: 'Why does the engineer draw the normal direction?', options: ['To choose the object color.', 'To change the surface material.', 'To make the force sign convention clear.'], answer: 2,
      speaking: 'Play a teammate reviewing my contact model. Ask me how I choose the normal direction and what assumption the model makes.',
      writing: '描述一个点接触模型的假设。说明为什么需要约定法线方向。'
    },
    {
      title: '从指尖力到物体受力',
      terms: [['grasp matrix','抓持矩阵'],['net wrench','合力与合力矩'],['moment arm','力臂']],
      article: 'A grasp matrix maps fingertip forces to a net wrench on the object for a specified set of contact points and coordinate frames. The torque contribution depends on the force direction and its moment arm relative to a chosen origin. Two finger forces can cancel in translation while still producing a torque. Before comparing trials, the engineer states the wrench frame and the point about which the torque is computed.',
      question: 'Why can two forces with zero net force still matter?', options: ['They always cancel each other completely.', 'Their moment arms can produce a net torque.', 'They change the object mass.'], answer: 1,
      speaking: 'Ask me why two forces can produce a torque even when their vector sum is zero. Ask me to state the reference point.',
      writing: '说明抓持矩阵的输入、输出和参考系。补充一个合力为零但合力矩非零的例子。'
    },
    {
      title: '检查抗扰能力',
      terms: [['force closure','力封闭'],['disturbance wrench','扰动力与扰动力矩'],['grasp margin','抓握裕度']],
      article: 'A theoretical force closure check asks whether the grasp can resist disturbances in any direction under the assumed contact model. A practical test also needs force limits, because real actuators cannot produce arbitrary forces. The team applies a small disturbance wrench in several directions and records when the grasp fails. They report a grasp margin for the tested directions and describe what remains untested instead of generalizing from a single push.',
      question: 'What additional constraint matters in the physical test?', options: ['The actuator force limits.', 'The color of the object.', 'The filename of the model.'], answer: 0,
      speaking: 'Play a reviewer. Ask me whether passing one disturbance test is enough to characterize grasp robustness.',
      writing: '说明理论检查和实际抗扰实验各能支持什么结论，并给出一项实验限制。'
    },
    {
      title: '描述抓握的预紧力',
      terms: [['internal force','内力'],['preload','预紧力'],['force distribution','力分配']],
      article: 'Two opposing fingers squeeze an object before lifting it. Increasing the preload can raise the normal forces without moving the object if the forces balance. This internal force does not add a net wrench, but it changes the force distribution at the contacts. The team limits the squeeze to avoid deforming a soft object and tests several preload values. Each trial uses the same motion so that the comparison is meaningful.',
      question: 'Why does the team keep the motion the same?', options: ['To avoid measuring contact forces.', 'To guarantee zero deformation.', 'To compare preload values under similar conditions.'], answer: 2,
      speaking: 'Ask me how preload can change the grasp while the object stays still, and how I would choose a safe test range.',
      writing: '解释为什么手指可以更用力地夹紧，而物体的合力仍保持不变。'
    },
    {
      title: '复盘手指运动范围',
      terms: [['joint limit','关节限位'],['reachable workspace','可达工作空间'],['fingertip Jacobian','指尖雅可比矩阵']],
      article: 'A planned pinch places two fingertips on opposite sides of a small part. The planner checks each joint limit before accepting the pose. It then uses the fingertip Jacobian to examine how small joint motions change fingertip velocity near the target. A pose inside the reachable workspace may still be a poor choice if the joints are near their limits. The team therefore compares several poses with the same contact locations.',
      question: 'Why might a reachable pose still be a poor choice?', options: ['Reachability guarantees a useful motion.', 'A joint may be close to its limit.', 'The fingertips cannot be modeled.'], answer: 1,
      speaking: 'Ask me to explain why reaching the contact points is only one requirement for a useful pinch pose.',
      writing: '写一段姿态筛选说明，区分能到达触点和能在触点附近有效运动。'
    },
    {
      title: '组织多指协同动作',
      terms: [['hand synergy','手部协同模式'],['joint coordination','关节协调'],['coupled motion','耦合运动']],
      article: 'A hand synergy represents a pattern of coordinated joint motion. Rather than asking the operator to command every joint separately, a low-dimensional controller can use a small number of parameters to shape the hand. The engineer compares a coupled motion pattern with independently commanded fingers. The pattern is easy to use for simple objects, but joint coordination must change when the fingers need to reposition around an irregular surface.',
      question: 'When might the fixed motion pattern be less useful?', options: ['When grasping a familiar simple shape.', 'When recording a joint angle.', 'When fingers must adjust around an irregular surface.'], answer: 2,
      speaking: 'Play a team member choosing a controller. Ask me to explain the trade-off between convenience and finger independence.',
      writing: '比较协同控制和独立控制。分别举一个适合的操作场景。'
    },
    {
      title: '说明柔顺接触控制',
      terms: [['impedance control','阻抗控制'],['virtual stiffness','虚拟刚度'],['damping','阻尼']],
      article: 'In a simulation, the fingertip approaches a rigid surface under impedance control. A larger virtual stiffness can reduce position error away from the surface, but it may also raise contact force for the same displacement. Damping helps shape the transient response. The engineer changes one setting at a time and compares the peak force and settling behavior. They document the control rate and contact model so that another person can reproduce the comparison.',
      question: 'What does the engineer change to isolate the effects?', options: ['One setting at a time.', 'Every setting at once.', 'Only the object name.'], answer: 0,
      speaking: 'Ask me how I would compare two virtual stiffness settings and what I would report about damping.',
      writing: '写三句话说明控制参数变化、观察指标和复现实验需要的条件。'
    },
    {
      title: '从触觉信号发现滑移',
      terms: [['tactile feedback','触觉反馈'],['slip detection','滑移检测'],['detection threshold','检测阈值']],
      article: 'A tactile sensor reports changes in the contact patch while the hand holds a block. The team tests a slip detection rule based on a change in the signal over a short window. A low detection threshold catches subtle movement but may also trigger false alarms. To compare thresholds, the team records touch data and a separate camera observation, then checks which alerts correspond to actual movement and which occur while the object is stationary.',
      question: 'Why does the team use a camera observation?', options: ['To make the threshold lower automatically.', 'To check whether the object actually moved.', 'To replace all tactile measurements.'], answer: 1,
      speaking: 'Ask me to explain the trade-off between missed detections and false alarms in a tactile experiment.',
      writing: '用英文解释滑移检测规则，并说明如何核对一次告警是否对应真实滑移。'
    },
    {
      title: '描述手内操作的接触变化',
      terms: [['in-hand manipulation','手内操作'],['contact transition','接触转换'],['finger gaiting','手指交替重定位']],
      article: 'During in-hand manipulation, a robot hand rotates a part while trying to keep it supported. One finger releases its current contact and moves to a new location, while the other fingers maintain the grasp. This approach is called finger gaiting. A contact transition can fail if the remaining contacts cannot support the part. The planner checks an intermediate grasp before allowing the moving finger to leave its position.',
      question: 'When does the planner check the intermediate grasp?', options: ['Only after the part has fallen.', 'After every finger has released.', 'Before the moving finger leaves its contact.'], answer: 2,
      speaking: 'Ask me to describe a safe order for changing one contact during an in-hand rotation in simulation.',
      writing: '将一次手内旋转拆成三个阶段，并写明哪一步需要检查中间抓握。'
    },
    {
      title: '解释轨迹优化的取舍',
      terms: [['trajectory optimization','轨迹优化'],['contact schedule','接触时序'],['feasibility','可行性']],
      article: 'The planner searches for an object rotation trajectory subject to joint and contact limits. With a fixed contact schedule, the solver knows when each finger should touch the object. The resulting problem may be easier to solve, but the schedule can rule out useful motions. The team first checks feasibility and then compares task time. A fast trajectory has little value if it violates a joint limit or loses a necessary contact.',
      question: 'Which check comes before comparing task time?', options: ['Whether the motion is feasible.', 'Whether the log looks short.', 'Whether a different hand is available.'], answer: 0,
      speaking: 'Ask me to defend a fixed contact schedule and describe one situation where I would revisit it.',
      writing: '用英文写下优化目标、两个约束，以及固定接触时序的一个局限。'
    },
    {
      title: '比较基线与学习策略',
      terms: [['baseline controller','基线控制器'],['domain randomization','域随机化'],['transfer gap','迁移差距']],
      article: 'A team compares a learned grasping policy with a baseline controller in simulation. They use the same objects, initial poses and success criteria. Domain randomization changes properties such as friction and object mass during training. To estimate the transfer gap, the team compares the simulated results with a limited set of physical trials. They report uncertainty because the physical sample is small and the observed difference can depend on the setup.',
      question: 'Why use the same objects and success criteria?', options: ['To remove every difference between simulation and reality.', 'To make the comparison between controllers fairer.', 'To guarantee the learned policy is better.'], answer: 1,
      speaking: 'Play a research colleague. Ask what a fair baseline would be and what the physical sample can support.',
      writing: '写一段对比实验方案，说明基线、控制变量和仿真到实物迁移的限制。'
    },
    {
      title: '用英文完成一次实验汇报',
      terms: [['success criterion','成功判据'],['failure mode','失效模式'],['confidence interval','置信区间']],
      article: 'The final report defines a success criterion before presenting the results: the object must remain in the hand for a specified hold time. The team lists two recurring failure modes and shows how they were identified from recordings. A confidence interval accompanies the estimated success rate, and the report describes the sample size and assumptions. The presentation ends with a limitation and a proposal for a new experiment that can test the most important uncertainty.',
      question: 'What accompanies the estimated success rate?', options: ['A detailed hardware purchase list.', 'A guarantee for new objects.', 'A confidence interval and information about the sample.'], answer: 2,
      speaking: 'Act as a group-meeting audience. Ask me to summarize my experiment in one minute, then ask about one limitation.',
      writing: '写一段 50–80 词的英文实验摘要。描述判据、主要观察、限制和下一步。'
    }
  ].map((lesson, index) => ({...lesson, day:index + 1, terms:lesson.terms.map(([word, meaning], i) => ({id:`d${String(index + 1).padStart(2,'0')}-${i + 1}`, word, meaning}))}));
  if (typeof module !== 'undefined' && module.exports) module.exports = lessons;
  else root.HandLessons = lessons;
})(globalThis);
