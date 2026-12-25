package com.worksphere.backend.service;
import com.worksphere.backend.model.Task;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class TaskService {
    private final List<Task> tasks= new ArrayList<>();
    private final AtomicLong idGenerator=new AtomicLong(1);
    public TaskService(){
        tasks.add(new Task(idGenerator.getAndIncrement(),"Design Er Diagram","Finalize WorkSphere relational schema with core and HR tables","DONE","HIGH","Sukhbir Singh","2026-12-25"));
        tasks.add(new Task(idGenerator.getAndIncrement(),"Build Spring Boot REST API","Implement GET and POST /api/tasks endpoints with validation","IN_PROGRSS","HIGH","Sukhbir Singh","2026-12-2027"));
        tasks.add(new Task(idGenerator.getAndIncrement(),"Build React Kanban UI","Create responsive login and role-based dashboard prototye","TODO","MEDIUM","Sukhbir Singh","2026-12-28"));
    }
    public List<Task> getAllTasks(){
        return new ArrayList<>(tasks);
    }
    public Task createTask(Task task){
        if (task.getTitle()==null||task.getTitle().trim().isEmpty()){
            throw new IllegalArgumentException("Task title is required.");
        }
        String status=(task.getStatus()==null||task.getStatus().trim().isEmpty())?"TODO":task.getStatus().trim().toUpperCase();
        String priority=(task.getPriority()==null||task.getPriority().trim().isEmpty())?"MEDIUM":task.getPriority().trim().toUpperCase();
        Task newTask=new Task(idGenerator.getAndIncrement(),task.getTitle().trim(),task.getDescription()!=null?task.getDescription().trim():"",status,priority,task.getAssignedTo()!=null?task.getAssignedTo().trim():"Unassigned",task.getDueDate()!=null?task.getDueDate().trim():"");
        tasks.add(newTask);
        return newTask;
    }
}
