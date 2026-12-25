package com.worksphere.backend.model;
public class Task{
    private Long id;
    private String title;
    private String description;
    private String status;
    private String priority;
    private String assignedTo;
    private String dueDate;
    public Task(){
    }
    public Task(Long id, String title, String description, String status, String priority, String assignedTo, String dueDate){
        this.id=id;
        this.title=title;
        this.description=description;
        this.status=status;
        this.priority=priority;
        this.assignedTo=assignedTo;
        this.dueDate=dueDate;
    }
    public Long getId(){
        return id;
    }
    public void setId(Long id){
        this.id=id;
    }
    public String getTitle(){
        return title;
    }
    public void setTitle(String title){
        this.title=title;
    }
    public String getDescription(){
        return description;
    }
    public void setDescription(String description){
        this.description=description;
    }
    public String getStatus(){
        return status;
    }
    public void setStatus(String status){
        this.status=status;
    }
    public String getPriority(){
        return priority;
    }
    public void setPriority(String priority){
        this.priority=priority;
    }
    public String getAssignedTo(){
        return assignedTo;
    }
    public void setAssignedTo(String assignedTo){
        this.assignedTo=assignedTo;
    }
    public String getDueDate(){
        return dueDate;
    }
    public void setDueDate(String dueDate){
        this.dueDate=dueDate;
    }
}